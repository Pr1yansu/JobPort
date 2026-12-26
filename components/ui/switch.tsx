"use client";

import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    ref={ref}
    className={cn(
      "inline-flex h-8 w-[52px] flex-none items-center rounded-full bg-ink/20 p-1 transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-blue",
      className
    )}
    {...props}
  >
    <SwitchPrimitives.Thumb className="block size-6 rounded-full bg-white transition-transform duration-200 ease-hoist data-[state=checked]:translate-x-5" />
  </SwitchPrimitives.Root>
));
Switch.displayName = SwitchPrimitives.Root.displayName;

export { Switch };
