import { z } from "zod";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import {
  appliedAsRecruiter,
  company,
  jobTypes,
  experienceLevels,
  jobLocations,
  skills,
  jobs,
  jobSkills,
  applicants,
} from "@/db/job-schema";
import {
  jobSchema,
  skillSchema,
} from "@/schema/job-schema";
import { users } from "@/db/users-schema";
import { db } from "@/config/db";
import {
  eq,
  or,
  ilike,
  and,
  asc,
  desc,
  gte,
  lt,
  lte,
  exists,
  inArray,
} from "drizzle-orm/expressions";
import { auth } from "@/auth";
import { isDemoAccount, maskEmail, shownPerson } from "@/lib/people";
import { endOfDay } from "@/utils/deadline";
import { notifyFollowers } from "@/utils/notify-followers";
import { mailAdmins } from "./mail-admins";

const app = new Hono()
  .post(
    "/applyAsRecruiter",
    async (c) => {
      try {
        const session = await auth();
        const userId = session?.user?.id;

        if (!userId) {
          return c.json({ success: false, message: "Please sign in first" });
        }

        // Only an admin's decision moves an application on from here.
        const approved = "PENDING" as const;

        const existingApplication = await db
          .select()
          .from(appliedAsRecruiter)
          .where(eq(appliedAsRecruiter.userId, userId))
          .limit(1);

        const [application] = existingApplication;

        if (!application) {
          await db.insert(appliedAsRecruiter).values({
            userId,
            approved,
            appliedDate: new Date(),
          });

          await mailAdmins(session.user);

          return c.json({
            success: true,
            message: "Your request is on its way",
          });
        }

        if (application.maximumTimeAllowed <= 0) {
          return c.json({
            success: false,
            message: "You have asked often enough. Please wait for an answer.",
          });
        }

        if (application.approved === "APPROVED") {
          return c.json({
            success: false,
            message: "You can already hire",
          });
        }

        if (application.approved === "REJECTED") {
          return c.json({
            success: false,
            message: "An admin has already said no",
          });
        }

        await db
          .update(appliedAsRecruiter)
          .set({
            approved,
            appliedDate: new Date(),
            maximumTimeAllowed: application.maximumTimeAllowed - 1,
          })
          .where(eq(appliedAsRecruiter.userId, userId));

        await mailAdmins(session.user);

        return c.json({
          success: true,
          message: "Your request is on its way",
        });
      } catch (error) {
        console.log(error);
        return c.json({
          success: false,
          message: "Failed to apply as recruiter",
        });
      }
    }
  )
  .post("/add/skills", zValidator("json", skillSchema), async (c) => {
    const session = await auth();
    const user = session?.user;

    if (!user?.id || user.role === "USER") {
      return c.json({ id: null, message: "Only people who hire can add a skill" });
    }

    const { label, value } = c.req.valid("json");
    const existing = await db.query.skills.findFirst({ where: eq(skills.value, value) });
    if (existing) return c.json({ id: existing.id, message: "Already in the list" });

    const [added] = await db
      .insert(skills)
      .values({ label, value, createdBy: user.id })
      .returning({ id: skills.id });

    return c.json({ id: added.id, message: `${label} added` });
  })
  .post("/create/job", zValidator("json", jobSchema), async (c) => {
    try {
      const session = await auth();
      const user = session?.user;

      if (!user) {
        return c.json({ success: false, message: "User not found" });
      }
      if (user.role === "USER") {
        return c.json({ success: false, message: "User not authorized" });
      }

      const {
        companyId,
        description,
        experienceLevelId,
        jobLocationId,
        jobTypeId,
        title,
        deadline,
        salary,
        currencyType,
        skillIds,
      } = c.req.valid("json");

      const allSkills = skillIds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const requiredEntities = [
        { entity: company, id: companyId, message: "Company does not exist" },
        { entity: jobTypes, id: jobTypeId, message: "Job type does not exist" },
        {
          entity: experienceLevels,
          id: experienceLevelId,
          message: "Experience level does not exist",
        },
        {
          entity: jobLocations,
          id: jobLocationId,
          message: "Job location does not exist",
        },
      ];

      for (const { entity, id, message } of requiredEntities) {
        const exists = await db
          .select()
          .from(entity)
          .where(eq(entity.id, id))
          .limit(1);
        if (!exists.length) {
          return c.json({ success: false, message });
        }
      }

      const [own] = await db
        .select({ id: company.id })
        .from(company)
        .where(and(eq(company.id, companyId), eq(company.createdBy, user.id as string)));
      if (!own && user.role !== "ADMIN") {
        return c.json({ success: false, message: "You can only post for your own companies" });
      }

      // Check if all skills exist
      const existingSkills = await db
        .select()
        .from(skills)
        .where(inArray(skills.id, allSkills));
      if (existingSkills.length !== allSkills.length) {
        return c.json({
          success: false,
          message: "One or more skills does not exist",
        });
      }

      // Insert job data
      const [job] = await db
        .insert(jobs)
        .values({
          companyId,
          deadline: endOfDay(deadline),
          description,
          experienceLevelId,
          jobLocationId,
          jobTypeId,
          postedBy: user.id as string,
          salary: Math.round(salary),
          title,
          currencyType,
          postedDate: new Date(),
        })
        .returning();

      await db
        .insert(jobSkills)
        .values(allSkills.map((skillId) => ({ jobId: job.id, skillId })));

      // Anybody can post with a demo account, so those posts send no mail.
      if (!isDemoAccount(user.email)) {
        await notifyFollowers(companyId, title);
      }

      return c.json({ success: true, message: "Job posted successfully" });
    } catch (error) {
      console.error(error);
      return c.json({ success: false, message: "Failed to create job" });
    }
  })
  .get("/jobTypes", async (c) => {
    try {
      const data = await db.select().from(jobTypes);
      return c.json({
        success: true,
        jobTypes: data,
        message: "Job types fetched successfully",
      });
    } catch (error) {
      console.log(error);
      return c.json({
        success: false,
        jobTypes: [],
        message: "Failed to fetch job types",
      });
    }
  })
  .get("/jobLocations", async (c) => {
    try {
      const data = await db.select().from(jobLocations);
      return c.json({
        success: true,
        jobLocations: data,
        message: "Job locations fetched successfully",
      });
    } catch (error) {
      console.log(error);
      return c.json({
        success: false,
        jobLocations: [],
        message: "Failed to fetch job locations",
      });
    }
  })
  .get("/experienceLevels", async (c) => {
    try {
      const data = await db.select().from(experienceLevels);
      return c.json({
        success: true,
        experienceLevels: data,
        message: "Experience levels fetched successfully",
      });
    } catch (error) {
      console.log(error);
      return c.json({
        success: false,
        experienceLevels: [],
        message: "Failed to fetch experience levels",
      });
    }
  })
  .get("/skills", async (c) => {
    try {
      const data = await db.select().from(skills);
      return c.json({
        success: true,
        skills: data,
        message: "Skills fetched successfully",
      });
    } catch (error) {
      console.log(error);
      return c.json({
        success: false,
        skills: [],
        message: "Failed to fetch skills",
      });
    }
  })
  .get("/get/posted/date", async (c) => {
    try {
      const data = await db
        .select({
          postedDate: jobs.postedDate,
        })
        .from(jobs)
        .orderBy(desc(jobs.postedDate));

      const uniqueDates = new Set(
        data.map((item) => item.postedDate.toDateString())
      );

      const dates = Array.from(uniqueDates);

      return c.json({
        success: true,
        dates: dates,
        message: "Posted dates fetched successfully",
      });
    } catch (error) {
      console.log(error);
      return c.json({
        success: false,
        dates: [],
        message: "Failed to fetch posted dates",
      });
    }
  })
  .get(
    "/",
    zValidator(
      "query",
      z.object({
        query: z.string().optional().nullable(),
        companyId: z.string().optional().nullable(),
        experienceLevelId: z.string().optional().nullable(),
        postedDate: z.coerce.date().optional().nullable(),
        jobLocationId: z.string().optional().nullable(),
        jobTypeId: z.string().optional().nullable(),
        status: z.enum(["OPEN", "CLOSED"]).optional().nullable(),
      })
    ),
    async (c) => {
      const {
        query,
        companyId,
        jobLocationId,
        experienceLevelId,
        jobTypeId,
        status,
        postedDate,
      } = c.req.valid("query");

      Object.keys(c.req.query).forEach((key) => {
        const query = c.req.query as Record<string, any>;
        if (query[key] === "" || query[key] === null) {
          delete query[key];
        }
      });

      try {
        const data = await db.query.jobs.findMany({
          where: (jobs) =>
            and(
              query
                ? or(
                    ilike(jobs.title, `%${query}%`),
                    exists(
                      db
                        .select()
                        .from(jobSkills)
                        .innerJoin(skills, eq(jobSkills.skillId, skills.id))
                        .where(
                          and(
                            eq(jobSkills.jobId, jobs.id),
                            ilike(skills.label, `%${query}%`)
                          )
                        )
                    )
                  )
                : undefined,
              companyId ? eq(jobs.companyId, companyId) : undefined,
              jobLocationId ? eq(jobs.jobLocationId, jobLocationId) : undefined,
              experienceLevelId
                ? eq(jobs.experienceLevelId, experienceLevelId)
                : undefined,
              jobTypeId ? eq(jobs.jobTypeId, jobTypeId) : undefined,
              // Unless somebody asks for closed ones, only what can still be applied for.
              status === "CLOSED"
                ? or(eq(jobs.status, "CLOSED"), lt(jobs.deadline, new Date()))
                : and(eq(jobs.status, "OPEN"), gte(jobs.deadline, new Date())),
              postedDate ? lte(jobs.postedDate, postedDate) : undefined
            ),
          with: {
            company: { columns: { followers: false } },
            jobType: true,
            jobLocation: true,
            postedByUser: { columns: shownPerson },
            jobSkills: { with: { skill: true } },
          },
          orderBy: asc(jobs.deadline),
        });

        const totalCount = data.length;

        return c.json({
          success: true,
          message: "Jobs fetched successfully",
          jobs: data,
          totalCount,
        });
      } catch (error) {
        console.log(error);
        return c.json({
          success: false,
          message: "Something went wrong",
          jobs: [],
          totalCount: 0,
        });
      }
    }
  )
  .get("/:id", async (c) => {
    try {
      const { id } = c.req.param();
      const session = await auth();
      const viewer = session?.user?.id;

      const data = await db.query.jobs.findFirst({
        where: (jobs) => eq(jobs.id, id),
        with: {
          company: true,
          jobType: true,
          experienceLevel: true,
          jobLocation: true,
          postedByUser: { columns: { ...shownPerson, email: true } },
          jobSkills: {
            with: {
              skill: true,
            },
          },
          // Who else applied is nobody's business: only the viewer's own application.
          applicants: {
            columns: { id: true, userId: true, status: true },
            where: eq(applicants.userId, viewer ?? ""),
          },
        },
      });

      return c.json({
        success: true,
        message: "Job fetched successfully",
        // Only people with an account may write to the recruiter.
        job: data && {
          ...data,
          postedByUser: {
            ...data.postedByUser,
            email: viewer ? data.postedByUser.email : "",
          },
        },
      });
    } catch (error) {
      console.log(error);
      return c.json({
        success: false,
        message: "Failed to fetch job",
        job: null,
      });
    }
  })
  .patch("/apply/:id", async (c) => {
    try {
      const session = await auth();
      const user = session?.user;

      if (!user) {
        return c.json({ success: false, message: "User not found" });
      }

      const { id } = c.req.param();
      const userId = user.id as string;

      const [job] = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, id))
        .limit(1);

      if (!job) {
        return c.json({ success: false, message: "Job not found" });
      }

      if (job.postedBy === userId) {
        return c.json({
          success: false,
          message: "You cannot apply for your own job",
        });
      }

      if (job.status === "CLOSED") {
        return c.json({ success: false, message: "Job is closed" });
      }

      if (job.deadline < new Date()) {
        return c.json({ success: false, message: "Job deadline has passed" });
      }

      // ✅ Check if already applied directly in `applicants` table
      const [existing] = await db
        .select()
        .from(applicants)
        .where(and(eq(applicants.userId, userId), eq(applicants.job_id, id)))
        .limit(1);

      if (existing) {
        return c.json({
          success: false,
          message: "You have already applied for this job",
        });
      }

      const [applicant] = await db
        .insert(applicants)
        .values({
          userId,
          appliedDate: new Date(),
          resumeUrl: null,
          job_id: id,
        })
        .returning();

      if (!applicant) {
        return c.json({
          success: false,
          message: "Failed to create applicant",
        });
      }

      return c.json({
        success: true,
        message: "Applied for job successfully",
      });
    } catch (error) {
      console.error(error);
      return c.json({
        success: false,
        message: "Failed to apply for job",
      });
    }
  })
  .get("/get/all/applicants", async (c) => {
    try {
      const session = await auth();
      const user = session?.user;

      if (!user) {
        return c.json({
          success: false,
          message: "User not found",
          applicants: [],
        });
      }

      if (user.role !== "RECRUITER" && user.role !== "ADMIN") {
        return c.json({
          success: false,
          message: "User not authorized",
          applicants: [],
        });
      }

      // Get all applicants for jobs posted by current user
      const data = await db
        .select({
          id: applicants.id,
          name: users.name,
          email: users.email,
          image: users.image,
          jobId: jobs.id,
          appliedDate: applicants.appliedDate,
          status: applicants.status,
        })
        .from(applicants)
        .innerJoin(users, eq(applicants.userId, users.id))
        .innerJoin(jobs, eq(applicants.job_id, jobs.id))
        .where(eq(jobs.postedBy, user.id as string))
        .orderBy(desc(applicants.appliedDate));

      const formatted = data.map((person) => ({
        ...person,
        status: person.status ?? ("APPLIED" as const),
        email: person.email && isDemoAccount(user.email) ? maskEmail(person.email) : person.email,
      }));

      return c.json({
        success: true,
        message: "Applicants fetched successfully",
        applicants: formatted,
      });
    } catch (error) {
      console.error(error);
      return c.json({
        success: false,
        message: "Failed to fetch applicants",
        applicants: [],
      });
    }
  })
  .patch(
    "/applicant/:id",
    zValidator(
      "json",
      z.object({
        status: z.enum(["APPLIED", "INTERVIEWED", "OFFERED", "REJECTED"]),
      })
    ),
    async (c) => {
      try {
        const session = await auth();
        const user = session?.user;

        if (!user) {
          return c.json({ success: false, message: "User not found" });
        }

        if (user.role !== "RECRUITER" && user.role !== "ADMIN") {
          return c.json({ success: false, message: "User not authorized" });
        }

        const { id } = c.req.param();
        const { status } = c.req.valid("json");

        const ownJobs = db
          .select({ id: jobs.id })
          .from(jobs)
          .where(eq(jobs.postedBy, user.id as string));

        const [updated] = await db
          .update(applicants)
          .set({ status })
          .where(
            user.role === "ADMIN" && !isDemoAccount(user.email)
              ? eq(applicants.id, id)
              : and(eq(applicants.id, id), inArray(applicants.job_id, ownJobs))
          )
          .returning();

        if (!updated) {
          return c.json({ success: false, message: "Applicant not found" });
        }

        return c.json({
          success: true,
          message: `Applicant status updated to ${status}`,
          applicant: updated,
        });
      } catch (error) {
        console.error(error);
        return c.json({ success: false, message: "Failed to update applicant status" });
      }
    }
  )
  .get("/get/posted-jobs", async (c) => {
    try {
      const session = await auth();
      const user = session?.user;

      if (!user) {
        return c.json({ success: false, message: "User not found", jobs: [] });
      }

      if (user.role !== "RECRUITER" && user.role !== "ADMIN") {
        return c.json({ success: false, message: "User not authorized", jobs: [] });
      }

      const data = await db.query.jobs.findMany({
        where: (jobs) => eq(jobs.postedBy, user.id as string),
        with: {
          company: { columns: { name: true, logoUrl: true } },
          jobType: true,
          jobLocation: true,
          applicants: { columns: { id: true, status: true } },
        },
        orderBy: (jobs, { desc }) => [desc(jobs.postedDate)],
      });

      return c.json({
        success: true,
        message: "Posted jobs fetched successfully",
        jobs: data,
      });
    } catch (error) {
      console.error(error);
      return c.json({
        success: false,
        message: "Failed to fetch posted jobs",
        jobs: [],
      });
    }
  });

export default app;
