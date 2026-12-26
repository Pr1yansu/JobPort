import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/config/db";
import { users } from "@/db/users-schema";
import { eq } from "drizzle-orm/expressions";
import { comparePasswords, hashPassword, isOldHash } from "./lib/password";

export default {
  providers: [
    GitHub,
    Google,
    Facebook,
    Credentials({
      name: "Credentials",
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        const { email, password } = credentials;

        if (!email || !password) {
          return null;
        }

        const user = await db
          .select()
          .from(users)
          .where(eq(users.email, email as string))
          .limit(1);

        if (!user.length || !user[0].password) {
          return null;
        }

        const isValid = comparePasswords(password as string, user[0].password);

        if (!isValid) {
          return null;
        }

        if (isOldHash(user[0].password)) {
          await db
            .update(users)
            .set({ password: hashPassword(password as string) })
            .where(eq(users.id, user[0].id));
        }

        const { id, name, image } = user[0];
        return { id, name, image, email: user[0].email };
      },
    }),
  ],
} satisfies NextAuthConfig;
