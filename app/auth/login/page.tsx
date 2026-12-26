import React from "react";
import AuthCardWrapper from "@/components/auth/auth-card-wrapper";
import LoginForm from "@/components/auth/login-form";

// Auth.js sends people back here with a reason when a social sign-in fails.
const REASONS: Record<string, string> = {
  OAuthAccountNotLinked:
    "This email already has an account. Sign in the way you did the first time.",
  AccessDenied: "This account can't sign in.",
};

const LoginPage = ({ searchParams }: { searchParams: { error?: string } }) => {
  const { error } = searchParams;

  return (
    <div className="relative bg-gradient-to-r from-violet-400/80 via-indigo-200/80 to-indigo-400/80">
      <div className="flex items-center  mx-auto justify-center min-h-screen max-w-screen-2xl relative">
        <AuthCardWrapper
          title="Login"
          redirectLink="/auth/register"
          redirectText="Signup"
          socials={true}
        >
          {error && (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {REASONS[error] ?? "That didn't work. Please try again."}
            </p>
          )}
          <LoginForm />
        </AuthCardWrapper>
      </div>
      <div></div>
    </div>
  );
};

export default LoginPage;
