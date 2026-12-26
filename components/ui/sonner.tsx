"use client";

import { Toaster as Sonner } from "sonner";

/** Short messages at the edge of the screen: "You follow Kestrel Pay". */
export const Toaster = () => (
  <Sonner
    theme="light"
    position="top-center"
    toastOptions={{
      style: { fontFamily: "inherit" },
      classNames: {
        toast: "!rounded-xl !border-0 !bg-ink !text-base !font-semibold !text-white !shadow-lg",
      },
    }}
  />
);
