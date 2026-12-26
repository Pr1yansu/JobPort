import NextAuth from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import authConfig from "@/auth.config";
import { db } from "@/config/db";
import { accounts, users, verificationTokens } from "@/db/users-schema";
import { eq } from "drizzle-orm/expressions";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // With our own tables, so that a new account gets its default role.
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    verificationTokensTable: verificationTokens,
  }),
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token }) {
      return token;
    },
    async signIn({ user, account }) {
      if (!user || !user.id) {
        return false;
      }

      const userData = await db
        .select()
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);

      // Somebody new from Google, GitHub or Facebook: the adapter creates the
      // account right after this check, so there is nothing to find yet.
      if (!userData.length) {
        return account?.provider !== "credentials";
      }

      const [u] = userData;

      return u.isBanned ? false : true;
    },
    async session({ session, token }) {
      if (!token || !token.sub) {
        return session;
      }

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, token.sub))
        .limit(1);

      if (!user.length) {
        return session;
      }

      const [userData] = user;

      if (token && userData) {
        session.user.id = userData.id;
        session.user.email = userData.email;
        session.user.name = userData.name;
        session.user.image = userData.image;
        session.user.role = userData.role ?? "USER";
        session.user.premium = userData.premium || false;
      }

      return session;
    },
  },
  ...authConfig,
  pages: {
    signIn: "/auth/login",
    signOut: "/",
    error: "/auth/login",
    verifyRequest: "/auth/verify-request",
  },
});
