import Link from "next/link";
import { Metadata } from "next";
import { AuthFrame } from "@/components/auth/auth-frame";
import { DemoRoles } from "@/components/auth/demo-roles";
import LoginForm from "@/components/auth/login-form";
import { SocialAuth } from "@/components/auth/social-auth";
import { enabledProviders } from "@/features/auth/social";

export const metadata: Metadata = { title: "Sign in" };

// Auth.js sends people back here with a reason when a social sign-in fails.
const REASONS: Record<string, string> = {
  OAuthAccountNotLinked:
    "This email already has an account. Sign in the way you did the first time.",
  AccessDenied: "This account can't sign in.",
};

const LoginPage = ({ searchParams }: { searchParams: { error?: string } }) => {
  const { error } = searchParams;

  return (
    <AuthFrame
      word="JOBPORT"
      title="Jobs that are open today"
      text="Every job shows its pay and the day it closes. When it closes, it leaves the list."
    >
      <div className="flex flex-col gap-3.5">
        <h2 className="text-[28px] font-bold tracking-[-0.025em]">Look around first</h2>
        <DemoRoles />
      </div>
      <hr className="border-line" />
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Sign in</h2>
        {error && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-destructive">
            {REASONS[error] ?? "That didn't work. Please try again."}
          </p>
        )}
        <LoginForm />
        <SocialAuth providers={enabledProviders()} />
        <p className="text-[15px] text-soft">
          New here?{" "}
          <Link
            href="/auth/register"
            className="inline-block px-1 py-3 font-semibold text-ink underline underline-offset-4 hover:text-blue"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthFrame>
  );
};

export default LoginPage;
