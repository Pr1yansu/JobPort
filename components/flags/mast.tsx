import { cn } from "@/lib/utils";
import { CompanyMark } from "./company-mark";

type MastProps = {
  name: string;
  logoUrl?: string | null;
  /** Up and waving once the application is sent, down at the deck before. */
  raised: boolean;
  size?: number;
  className?: string;
};

export function Mast({ name, logoUrl, raised, size = 96, className }: MastProps) {
  return (
    <div aria-hidden="true" className={cn("relative", className)}>
      <div className="absolute inset-y-0 left-0 w-1 rounded-full bg-ink" />
      <div className="absolute -left-[5px] -top-2.5 size-3.5 rounded-full bg-ink" />
      <div
        className="absolute inset-y-0 left-1 transition-transform duration-1000 ease-hoist"
        style={{ transform: raised ? "none" : `translateY(calc(100% - ${size + 28}px))` }}
      >
        <div className={cn("mt-3.5 origin-left", raised && "animate-wave")}>
          <CompanyMark name={name} logoUrl={logoUrl} size={size} className="!rounded-l-sm" />
        </div>
      </div>
    </div>
  );
}
