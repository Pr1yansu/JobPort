import { zValidator } from "@hono/zod-validator";
import { and, eq, ilike, inArray, ne, or } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/config/db";
import { users } from "@/db/users-schema";
import { maskEmail } from "@/lib/people";

/** In a search, % and _ stand for "anything". Here they are only characters. */
const escapeWildcards = (text: string) => text.replace(/[\\%_]/g, "\\$&");

/** For sharing a resume: finding people, and showing who it is shared with. */
const app = new Hono()
  .get("/search", zValidator("query", z.object({ words: z.string().trim().min(3) })), async (c) => {
    const userId = (await auth())?.user?.id;
    if (!userId) return c.json([], 401);

    const { words } = c.req.valid("query");
    const found = await db
      .select({ id: users.id, name: users.name, image: users.image, email: users.email })
      .from(users)
      .where(
        and(
          ne(users.id, userId),
          or(eq(users.email, words), ilike(users.name, `%${escapeWildcards(words)}%`))
        )
      )
      .limit(8);

    // Whoever knows the address sees it; a search by name shows only its start.
    return c.json(
      found.map((person) => ({
        ...person,
        email: person.email === words ? person.email : maskEmail(person.email),
      }))
    );
  })
  .get("/named", zValidator("query", z.object({ ids: z.string() })), async (c) => {
    if (!(await auth())?.user) return c.json([], 401);

    const ids = c.req.valid("query").ids.split(",").slice(0, 50);
    return c.json(
      await db
        .select({ id: users.id, name: users.name, image: users.image })
        .from(users)
        .where(inArray(users.id, ids))
    );
  });

export default app;
