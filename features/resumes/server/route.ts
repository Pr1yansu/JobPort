import { Hono } from "hono";
import { auth } from "@/auth";
import { publicKeys, resumeToken } from "./token";

const app = new Hono()
  .get("/token", async (c) => {
    const userId = (await auth())?.user?.id;
    c.header("Cache-Control", "no-store");
    return c.json({ token: userId ? await resumeToken(userId) : null });
  })
  .get("/keys", (c) => {
    c.header("Cache-Control", "public, max-age=300");
    return c.json(publicKeys());
  });

export default app;
