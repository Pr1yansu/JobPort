import Link from "next/link";
import { cn } from "@/lib/utils";
import { Flag } from "@/components/flags/flag";

export function Logo({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group flex min-h-11 items-center gap-3 text-[21px] font-bold tracking-[-0.02em] text-ink",
        className
      )}
    >
      <Flag name="P" size={size} className="origin-left group-hover:animate-wave" />
      JobPort
    </Link>
  );
}
