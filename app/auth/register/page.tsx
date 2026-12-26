import Link from "next/link";
import { Metadata } from "next";
import { AuthFrame } from "@/components/auth/auth-frame";
import RegisterForm from "@/components/auth/register-form";
import { SocialAuth } from "@/components/auth/social-auth";
import { enabledProviders } from "@/features/auth/social";

export const metadata: Metadata = { title: "Create an account" };

const Register = () => (
  <AuthFrame
    word="JOIN"
    title="Apply with one tap"
    text="Save the jobs you like, send an application, and see each step up to the offer."
  >
    <h2 className="text-[28px] font-bold tracking-[-0.025em]">Create an account</h2>
    <RegisterForm />
    <SocialAuth providers={enabledProviders()} />
    <p className="text-[15px] text-soft">
      Already have one?{" "}
      <Link
        href="/auth/login"
        className="inline-block px-1 py-3 font-semibold text-ink underline underline-offset-4 hover:text-blue"
      >
        Sign in
      </Link>
    </p>
  </AuthFrame>
);

export default Register;
