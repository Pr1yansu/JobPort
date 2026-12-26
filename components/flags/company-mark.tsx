"use client";

import { usePicture } from "@/hooks/use-picture";
import { cn } from "@/lib/utils";
import { Flag } from "./flag";

type CompanyMarkProps = {
  name: string;
  logoUrl?: string | null;
  size?: number;
  className?: string;
};

/** A company's own logo. Without one, or when it doesn't load, its signal flag. */
export function CompanyMark({ name, logoUrl, size = 48, className }: CompanyMarkProps) {
  const { works, picture } = usePicture(logoUrl);

  if (!logoUrl || !works) {
    return <Flag name={name} size={size} className={className} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- logos come from any address a recruiter enters
    <img
      src={logoUrl}
      alt=""
      width={size}
      height={size}
      {...picture}
      style={{ width: size, height: size, borderRadius: Math.round(size / 14) }}
      className={cn("block flex-none bg-card object-cover outline outline-1 outline-ink/15", className)}
    />
  );
}
