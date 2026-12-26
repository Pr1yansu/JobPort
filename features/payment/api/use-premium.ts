import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { client } from "@/lib/rpc";
import { loadRazorpay, Paid } from "../razorpay";

type Order = { id: string; amount: number; currency: string };

const placeOrder = async () => {
  const response = await client.api.data.payment.razorpay.$post();
  if (!response.ok) throw new Error("No order");
  return (await response.json()) as Order;
};

/** The server checks Razorpay's signature. Only then does somebody become premium. */
const confirmPayment = async (paid: Paid) => {
  const response = await fetch("/api/data/payment/razorpay/success", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      razorpayOrderId: paid.razorpay_order_id,
      razorpayPaymentId: paid.razorpay_payment_id,
      razorpaySignature: paid.razorpay_signature,
    }),
  });
  return response.ok;
};

/** Opens Razorpay's window and turns premium on once the payment is confirmed. */
export const useBuyPremium = () => {
  const router = useRouter();
  const { update } = useSession();

  const finish = async (paid: Paid) => {
    if (!(await confirmPayment(paid))) {
      toast.error("The payment couldn't be confirmed.");
      return;
    }
    toast.success("Payment received. You are premium now.");
    await update();
    router.refresh();
  };

  return useMutation({
    mutationFn: async () => {
      const Razorpay = await loadRazorpay();
      return { Razorpay, order: await placeOrder() };
    },
    onSuccess: ({ Razorpay, order }) => {
      new Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        name: "JobPort Premium",
        description: "Paid once",
        theme: { color: "#1646E0" },
        handler: finish,
      }).open();
    },
    onError: () => {
      toast.error("The payment didn't start. Please try again.");
    },
  });
};
