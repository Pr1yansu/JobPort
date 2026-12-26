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

/** Somebody's initials, and their picture on top once it has loaded. */
export function PersonMark({ name, image, size = 36, className }: PersonMarkProps) {
  const { works, picture } = usePicture(image);

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className={cn(
        "relative grid flex-none place-items-center overflow-hidden rounded-full bg-ink font-bold text-white",
        className
      )}
    >
      {initials(name)}
      {image && works && (
        // eslint-disable-next-line @next/next/no-img-element -- pictures come from Google, GitHub and Facebook
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          {...picture}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
