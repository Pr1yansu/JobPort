import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm/expressions";
import { auth } from "@/auth";
import { db } from "@/config/db";
import { applicants } from "@/db/job-schema";

/** The applications somebody has sent. Sending one is in features/jobs. */
const app = new Hono()
  .get("/", async (c) => {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) return c.json({ applications: [] });

    const applications = await db.query.applicants.findMany({
      columns: { id: true, status: true, appliedDate: true },
      where: eq(applicants.userId, userId),
      with: {
        job: {
          columns: { id: true, title: true, deadline: true },
          with: { company: { columns: { name: true, address: true, logoUrl: true } } },
        },
      },
      orderBy: desc(applicants.appliedDate),
    });

    return c.json({ applications });
  })
  .delete("/:jobId", async (c) => {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) return c.json({ success: false, message: "Please sign in first" });

    // Once the company has answered, the application is part of their records.
    const [takenBack] = await db
      .delete(applicants)
      .where(
        and(
          eq(applicants.userId, userId),
          eq(applicants.job_id, c.req.param("jobId")),
          eq(applicants.status, "APPLIED")
        )
      )
      .returning({ id: applicants.id });

    return takenBack
      ? c.json({ success: true, message: "Application taken back" })
      : c.json({ success: false, message: "The company has already answered this application" });
  });

export default app;
