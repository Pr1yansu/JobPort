"use client";

import { useCallback, useMemo } from "react";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { useSession } from "next-auth/react";
import { client } from "@/lib/rpc";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/** Lets Convex know who is signed in to JobPort. */
const useJobportSession = () => {
  const { status } = useSession();

  const fetchAccessToken = useCallback(async () => {
    const response = await client.api.data.resumes.token.$get();
    return (await response.json()).token;
  }, []);

  return useMemo(
    () => ({
      isLoading: status === "loading",
      isAuthenticated: status === "authenticated",
      fetchAccessToken,
    }),
    [status, fetchAccessToken]
  );
};

export const ResumeStore = ({ children }: { children: React.ReactNode }) => (
  <ConvexProviderWithAuth client={convex} useAuth={useJobportSession}>
    {children}
  </ConvexProviderWithAuth>
);
