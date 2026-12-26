import * as React from "react";

import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-[50px] w-full rounded-[10px] border-[1.5px] border-line bg-card px-3.5 text-base text-ink transition-colors placeholder:text-soft/80 file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:border-ink disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
