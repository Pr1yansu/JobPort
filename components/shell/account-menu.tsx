"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MORE_PAGES, Role } from "./pages";
import { PersonMark } from "./person-mark";

type AccountMenuProps = {
  name: string;
  image?: string | null;
  role: Role;
};

export function AccountMenu({ name, image, role }: AccountMenuProps) {
  const links = [{ name: "Profile", href: "/dashboard/profile" }, ...MORE_PAGES[role]];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account of ${name}`}
        className="ml-auto flex min-h-11 items-center gap-2.5 rounded-xl text-[15px] font-medium hover:text-blue"
      >
        <PersonMark name={name} image={image} />
        <span className="hidden max-w-40 truncate lg:block">{name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        {links.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.name}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => signOut({ callbackUrl: "/auth/login" })}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
