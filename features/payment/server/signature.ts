import crypto from "crypto";

type Payment = {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

/**
 * Razorpay signs "<order>|<payment>" with our secret key once somebody has paid.
 * Only Razorpay and this server know the key, so nobody else can sign.
 */
export function isPaymentGenuine(payment: Payment): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${payment.razorpayOrderId}|${payment.razorpayPaymentId}`)
    .digest("hex");

  const left = Buffer.from(expected);
  const right = Buffer.from(payment.razorpaySignature);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
