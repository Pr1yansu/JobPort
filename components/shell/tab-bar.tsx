"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MAIN_PAGES, Role } from "./pages";

/** The same links at the bottom of a phone, within reach of the thumb. */
export function TabBar({ role }: { role: Role }) {
  const pathname = usePathname();

  // On a single job, the Apply button has that place.
  if (/^\/dashboard\/jobs\/./.test(pathname)) return null;

  return (
    <nav
      aria-label="Main"
      className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {MAIN_PAGES[role].map(({ name, short, href }) => {
        const here = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={here ? "page" : undefined}
            className={cn(
              "relative grid min-h-14 flex-1 place-items-center px-1 text-[13px]",
              here ? "font-bold text-ink" : "font-medium text-soft"
            )}
          >
            {short ?? name}
            {here && (
              <motion.span
                layoutId="here-phone"
                className="absolute inset-x-0 top-0 h-[3px] bg-blue"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
