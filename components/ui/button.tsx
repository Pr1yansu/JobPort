import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "press inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-blue text-white hover:bg-blue/90",
        outline: "border-[1.5px] border-ink bg-transparent text-ink hover:bg-ink/5",
        secondary: "border border-line bg-card text-ink hover:border-ink/40",
        ghost: "text-soft hover:bg-ink/5 hover:text-ink",
        link: "text-ink underline underline-offset-4 hover:text-blue",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        "ghost-destructive": "text-soft hover:bg-destructive/10 hover:text-destructive",
      },
      size: {
        default: "h-11 px-5 text-base",
        sm: "h-10 rounded-[10px] px-3.5 text-[15px]",
        lg: "h-[52px] px-7 text-[17px]",
        xl: "h-14 px-8 text-lg",
        icon: "size-11",
        "icon-sm": "size-10 rounded-[10px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
