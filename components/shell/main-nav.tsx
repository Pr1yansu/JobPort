"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MAIN_PAGES, Role } from "./pages";

/** The page links in the top bar, on wide screens. */
export function MainNav({ role }: { role: Role }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="hidden flex-1 self-stretch md:flex">
      {MAIN_PAGES[role].map(({ name, href }) => {
        const here = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={here ? "page" : undefined}
            className={cn(
              "relative flex flex-col justify-center whitespace-nowrap px-3 text-base lg:px-3.5 transition-colors hover:text-ink",
              here ? "font-bold text-ink" : "font-medium text-soft"
            )}
          >
            {name}
            {/* Keeps the width of the bold name, so nothing moves when the page changes. */}
            <span aria-hidden="true" className="invisible h-0 overflow-hidden font-bold">
              {name}
            </span>
            {here && (
              <motion.span
                layoutId="here"
                className="absolute inset-x-0 bottom-0 h-[3px] bg-blue"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
