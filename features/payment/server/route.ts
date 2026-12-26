import { Hono } from "hono";
import Razorpay from "razorpay";
import { db } from "@/config/db";
import { orders } from "@/db/order";
import { auth } from "@/auth";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { users } from "@/db/users-schema";
import { PREMIUM_PRICE } from "@/features/payment/price";
import { isPaymentGenuine } from "@/features/payment/server/signature";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const app = new Hono()
  .post(
    "/razorpay",
    async (c) => {
      const session = await auth();
      const user = session?.user;

      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      try {
        const rzOrder = await razorpay.orders.create({
          amount: PREMIUM_PRICE * 100,
          currency: "INR",
          receipt: `receipt_${Date.now()}`,
          notes: {
            userId: user.id ?? "",
          },
        });

        if (!rzOrder || !rzOrder.id) {
          return c.json({ error: "Failed to create Razorpay order" }, 500);
        }

        const data = await db
          .insert(orders)
          .values({
            id: rzOrder.id,
            userId: user.id ?? "",
            amount: PREMIUM_PRICE.toString(),
            currency: "INR",
            status: "CREATED",
            receipt: rzOrder.receipt,
            razorpayOrderId: rzOrder.id,
          })
          .returning();

        return c.json({
          id: rzOrder.id,
          amount: rzOrder.amount,
          currency: rzOrder.currency,
        });
      } catch (error) {
        console.error("Error creating Razorpay order:", error);
        return c.json({ error: "Failed to create order" }, 500);
      }
    }
  )
  .post(
    "/razorpay/success",
    zValidator(
      "json",
      z.object({
        razorpayOrderId: z.string(),
        razorpayPaymentId: z.string(),
        razorpaySignature: z.string(),
      })
    ),
    async (c) => {
      const session = await auth();
      const user = session?.user;
      const payment = c.req.valid("json");
      if (!user || !user.id) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      try {
        const order = await db
          .select()
          .from(orders)
          .where(
            and(
              eq(orders.razorpayOrderId, payment.razorpayOrderId),
              eq(orders.userId, user.id)
            )
          )
          .limit(1);

        if (!order.length) {
          return c.json({ error: "Order not found" }, 404);
        }

        const [existingOrder] = order;

        if (existingOrder.status !== "CREATED") {
          return c.json({ error: "Order already processed" }, 400);
        }

        const paidInFull = Number(existingOrder.amount) >= PREMIUM_PRICE;

        if (!paidInFull || !isPaymentGenuine(payment)) {
          return c.json({ error: "Payment could not be verified" }, 400);
        }

        // Premium first: if the second step fails, the order can be sent again.
        await db
          .update(users)
          .set({ premium: true })
          .where(eq(users.id, user.id));

        await db
          .update(orders)
          .set({
            status: "COMPLETED",
            razorpayPaymentId: payment.razorpayPaymentId,
            updatedAt: new Date(),
          })
          .where(eq(orders.id, existingOrder.id));

        return c.json({
          message: "Payment successful",
          orderId: payment.razorpayOrderId,
        });
      } catch (error) {
        console.error("Error processing payment:", error);
        return c.json({ error: "Failed to process payment" }, 500);
      }
    }
  );

export default app;
