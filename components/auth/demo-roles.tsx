"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import { Flag } from "@/components/flags/flag";
import { useSignIn } from "@/features/auth/api/use-sign-in";
import { DEMO_PASSWORD, DEMO_ROLES } from "@/features/auth/demo-roles";

/** One tap into the demo, as whoever you want to be. */
export function DemoRoles() {
  const { enter, signingIn } = useSignIn();

  return (
    <div className="flex flex-col gap-2.5">
      {DEMO_ROLES.map(({ flag, name, text, email }) => (
        <button
          key={email}
          type="button"
          disabled={!!signingIn}
          onClick={() => enter({ email, password: DEMO_PASSWORD })}
          className="press group flex min-h-[68px] items-center gap-4 rounded-2xl border-[1.5px] border-line bg-card px-4 text-left hover:border-ink/40 disabled:opacity-60"
        >
          <Flag name={flag} size={36} className="origin-left group-hover:animate-wave" />
          <span className="flex flex-1 flex-col gap-0.5">
            <strong className="text-[17px] leading-tight">{name}</strong>
            <span className="text-[15px] text-soft">{text}</span>
          </span>
          {signingIn === email ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          )}
        </button>
      ))}
    </div>
  );
}
