"use client";

import { signIn } from "next-auth/react";
import { FaFacebook, FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { DEFAULT_ROUTE } from "@/routes";

const ICONS = { google: FcGoogle, github: FaGithub, facebook: FaFacebook };

type SocialAuthProps = {
  providers: { id: keyof typeof ICONS; name: string }[];
};

export function SocialAuth({ providers }: SocialAuthProps) {
  if (!providers.length) return null;

  return (
    <div className="grid auto-cols-fr grid-flow-col gap-2.5">
      {providers.map(({ id, name }) => {
        const Icon = ICONS[id];
        return (
          <Button
            key={id}
            type="button"
            variant="secondary"
            aria-label={`Continue with ${name}`}
            onClick={() => signIn(id, { callbackUrl: DEFAULT_ROUTE })}
            className="h-12 px-2"
          >
            <Icon />
            {name}
          </Button>
        );
      })}
    </div>
  );
}
