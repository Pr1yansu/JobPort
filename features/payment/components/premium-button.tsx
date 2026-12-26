"use client";

import { Button, ButtonProps } from "@/components/ui/button";
import { useBuyPremium } from "../api/use-premium";
import { PREMIUM_PRICE } from "../price";

export function PremiumButton(props: Pick<ButtonProps, "size" | "className">) {
  const { mutate: buy, isPending } = useBuyPremium();

  return (
    <Button {...props} disabled={isPending} onClick={() => buy()}>
      {isPending ? "Opening Razorpay" : `Get premium for ₹${PREMIUM_PRICE}`}
    </Button>
  );
}
