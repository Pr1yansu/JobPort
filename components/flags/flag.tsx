import { cn } from "@/lib/utils";
import { FLAGS, isSwallowtail, letterOf } from "./flags";

type FlagProps = {
  /** A letter or a whole name; a name flies under its first letter. */
  name: string;
  size?: number;
  className?: string;
};

export function Flag({ name, size = 40, className }: FlagProps) {
  const letter = letterOf(name);

  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ borderRadius: Math.round(size / 14) }}
      className={cn(
        "block flex-none",
        !isSwallowtail(letter) && "outline outline-1 outline-ink/15",
        className
      )}
    >
      {FLAGS[letter].map((shape, i) => (
        <path key={i} d={shape.d} fill={shape.fill} />
      ))}
    </svg>
  );
}
