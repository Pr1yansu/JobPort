import React from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import SocialAuth from "@/components/auth/social-auth";
import Link from "next/link";

interface AuthCardWrapperProps {
  title: string;
  redirectLink: string;
  redirectText: string;
  children: React.ReactNode;
  socials?: boolean;
}

const AuthCardWrapper = ({
  title,
  redirectLink,
  redirectText,
  children,
  socials = true,
}: AuthCardWrapperProps) => {
  // The names Auth.js itself reads, so a button only shows when it can work.
  const enableGoogle = !!process.env.AUTH_GOOGLE_ID && !!process.env.AUTH_GOOGLE_SECRET;
  const enableGithub = !!process.env.AUTH_GITHUB_ID && !!process.env.AUTH_GITHUB_SECRET;
  const enableFacebook = !!process.env.AUTH_FACEBOOK_ID && !!process.env.AUTH_FACEBOOK_SECRET;
  const anySocial = socials && (enableGoogle || enableGithub || enableFacebook);
  return (
    <Card className="max-w-[400px] w-full shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center tracking-wide">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {anySocial && (
          <>
            <SocialAuth google={enableGoogle} github={enableGithub} facebook={enableFacebook} />
            <span className="text-muted-foreground text-center block my-4">or</span>
          </>
        )}
        {children}
      </CardContent>
      <CardFooter className="justify-center">
        New job seeker?{" "}
        <Link
          href={redirectLink}
          className="text-primary hover:underline ms-4 font-semibold"
        >
          {redirectText}
        </Link>
      </CardFooter>
    </Card>
  );
};

export default AuthCardWrapper;
