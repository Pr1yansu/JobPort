"use client";

import { usePicture } from "@/hooks/use-picture";
import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

type PersonMarkProps = {
  name: string;
  image?: string | null;
  size?: number;
  className?: string;
};

/** Somebody's picture. Without one, or when it doesn't load, their initials. */
export function PersonMark({ name, image, size = 36, className }: PersonMarkProps) {
  const { works, picture } = usePicture(image);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.36) };

  if (image && works) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- pictures come from Google, GitHub and Facebook
      <img
        src={image}
        alt=""
        style={style}
        referrerPolicy="no-referrer"
        {...picture}
        className={cn("flex-none rounded-full object-cover", className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        "grid flex-none place-items-center rounded-full bg-ink font-bold text-white",
        className
      )}
    >
      {initials(name)}
    </span>
  );
}
