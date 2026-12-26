import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { and, asc, count, eq, gte, or } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/config/db";
import { company as companies, jobs } from "@/db/job-schema";
import { isDemoAccount } from "@/lib/people";
import { companySchema } from "@/schema/job-schema";

type Company = typeof companies.$inferSelect;
type Viewer = { id?: string; role: string | null } | undefined;

const canEdit = (company: Company, viewer: Viewer) =>
  viewer?.role === "ADMIN" || (viewer?.role === "RECRUITER" && company.createdBy === viewer.id);

/** What anybody may know about a company: how many follow it, but not who. */
const shownCompany = (company: Company, viewer: Viewer) => ({
  id: company.id,
  name: company.name,
  description: company.description,
  website: company.website,
  logoUrl: company.logoUrl,
  email: company.email,
  phone: company.phone,
  address: company.address,
  followers: company.followers?.length ?? 0,
  following: !!viewer?.id && !!company.followers?.includes(viewer.id),
  canEdit: canEdit(company, viewer),
});

/** An emptied field in the form means "take it away", not "leave it". */
const emptyToNull = ({ name, ...rest }: ReturnType<typeof companySchema.parse>) => ({
  name,
  description: rest.description || null,
  website: rest.website || null,
  email: rest.email || null,
  phone: rest.phone || null,
  address: rest.address || null,
  logoUrl: rest.logoUrl || null,
});

const findCompany = (id: string) =>
  db.query.company.findFirst({ where: eq(companies.id, id) });

const app = new Hono()
  .get("/", async (c) => {
    const viewer = (await auth())?.user;

    const [all, open] = await Promise.all([
      db.select().from(companies).orderBy(asc(companies.name)),
      db
        .select({ companyId: jobs.companyId, jobs: count() })
        .from(jobs)
        .where(and(eq(jobs.status, "OPEN"), gte(jobs.deadline, new Date())))
        .groupBy(jobs.companyId),
    ]);
    const openJobs = new Map(open.map((row) => [row.companyId, row.jobs]));

    return c.json({
      companies: all.map((company) => ({
        ...shownCompany(company, viewer),
        openJobs: openJobs.get(company.id) ?? 0,
      })),
    });
  })
  .get("/:id", async (c) => {
    const viewer = (await auth())?.user;
    const company = await findCompany(c.req.param("id"));

    return c.json({ company: company ? shownCompany(company, viewer) : null });
  })
  .post("/", zValidator("json", companySchema), async (c) => {
    const viewer = (await auth())?.user;

    if (!viewer?.id || (viewer.role !== "RECRUITER" && viewer.role !== "ADMIN")) {
      return c.json({ success: false, message: "Only people who hire can add a company", id: null });
    }

    const values = emptyToNull(c.req.valid("json"));
    const taken = await db.query.company.findFirst({
      where: or(
        eq(companies.name, values.name),
        values.website ? eq(companies.website, values.website) : undefined
      ),
    });

    if (taken) {
      return c.json({ success: false, message: `${taken.name} is already here`, id: null });
    }

    const [added] = await db
      .insert(companies)
      .values({ ...values, createdBy: viewer.id })
      .returning({ id: companies.id });

    return c.json({ success: true, message: `${values.name} added`, id: added.id });
  })
  .put("/update/:id", zValidator("json", companySchema), async (c) => {
    const viewer = (await auth())?.user;
    const company = await findCompany(c.req.param("id"));

    if (!company) return c.json({ success: false, message: "Company not found" });
    if (viewer?.role === "ADMIN" && isDemoAccount(viewer.email)) {
      return c.json({
        success: false,
        message: "The demo admin can look around, but not change companies.",
      });
    }
    if (!canEdit(company, viewer)) return c.json({ success: false, message: "Unauthorized." });

    await db
      .update(companies)
      .set({ ...emptyToNull(c.req.valid("json")), updatedAt: new Date() })
      .where(eq(companies.id, company.id));

    return c.json({ success: true, message: "Saved" });
  })
  .delete("/delete/:id", async (c) => {
    const viewer = (await auth())?.user;

    if (!viewer) return c.json({ success: false, message: "Unauthorized." });
    if (isDemoAccount(viewer.email)) {
      return c.json({
        success: false,
        message: "Demo accounts can look around, but not delete companies.",
      });
    }

    const company = await findCompany(c.req.param("id"));

    if (!company) return c.json({ success: false, message: "Company not found" });
    if (!canEdit(company, viewer)) return c.json({ success: false, message: "Unauthorized." });

    await db.delete(companies).where(eq(companies.id, company.id));

    return c.json({ success: true, message: `${company.name} deleted` });
  })
  .patch("/follow/:id", async (c) => {
    const viewerId = (await auth())?.user?.id;
    if (!viewerId) return c.json({ success: false, message: "Please sign in first" });

    const company = await findCompany(c.req.param("id"));
    if (!company) return c.json({ success: false, message: "Company not found" });

    const followers = company.followers ?? [];
    const following = followers.includes(viewerId);

    await db
      .update(companies)
      .set({
        followers: following ? followers.filter((id) => id !== viewerId) : [...followers, viewerId],
      })
      .where(eq(companies.id, company.id));

    return c.json({
      success: true,
      message: following ? `You no longer follow ${company.name}` : `You follow ${company.name}`,
    });
  });

export default app;
