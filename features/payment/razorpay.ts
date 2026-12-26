/** What Razorpay hands over after a payment. The server checks the signature. */
export type Paid = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type Checkout = new (options: {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  theme: { color: string };
  handler: (paid: Paid) => void;
}) => { open: () => void };

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

const loaded = () => (window as unknown as { Razorpay?: Checkout }).Razorpay;

/** Fetches Razorpay's window when somebody wants to pay, not on every page. */
export const loadRazorpay = () =>
  new Promise<Checkout>((resolve, reject) => {
    const ready = loaded();
    if (ready) return resolve(ready);

    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = () => {
      const Razorpay = loaded();
      if (Razorpay) resolve(Razorpay);
      else reject(new Error("Razorpay didn't start"));
    };
    script.onerror = () => reject(new Error("Razorpay didn't load"));
    document.head.append(script);
  });
