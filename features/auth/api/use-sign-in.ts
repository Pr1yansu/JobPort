import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { DEFAULT_ROUTE } from "@/routes";

type Credentials = { email: string; password: string };

/** Signs in with an email and password, then moves on to the person's first page. */
export const useSignIn = () => {
  const router = useRouter();
  const [signingIn, setSigningIn] = useState<string>();

  const enter = async ({ email, password }: Credentials) => {
    setSigningIn(email);

    const result = await signIn("credentials", { redirect: false, email, password }).catch(() => null);

    if (!result || result.error) {
      toast.error(result ? "That email and password don't match." : "No connection. Please try again.");
      setSigningIn(undefined);
      return;
    }

    router.push(DEFAULT_ROUTE);
    router.refresh();
  };

  return { enter, signingIn };
};
