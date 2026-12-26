import { addDays, format, isSameDay, subDays } from "date-fns";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { db } from "@/config/db";
import {
  applicants,
  appliedAsRecruiter,
  company,
  experienceLevels,
  jobLocations,
  jobs,
  jobSkills,
  jobTypes,
  skills,
} from "@/db/job-schema";
import { users } from "@/db/users-schema";
import { endOfDay } from "@/utils/deadline";
import { DEMO_APPLICATIONS, SAMPLE_JOBS, SAMPLE_PEOPLE } from "./sample-data";

const RECRUITER = "recruiter@demo.com";
const SEEKER = "user@demo.com";

const inDays = (days: number) => endOfDay(format(addDays(new Date(), days), "yyyy-MM-dd"));
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * Puts the demo back in order: the sample jobs close a few days from now again, and what
 * visitors made with the demo accounts goes. Runs once a day, when Vercel calls /api/ping.
 */
export const refreshDemo = async () => {
  // Previews share the database with the live site.
  if (process.env.VERCEL_ENV === "preview") return "skipped: preview";

  const demoUsers = await db.query.users.findMany({
    where: inArray(users.email, [RECRUITER, SEEKER]),
    columns: { id: true, email: true },
  });
  const recruiterId = demoUsers.find(({ email }) => email === RECRUITER)?.id;
  const seekerId = demoUsers.find(({ email }) => email === SEEKER)?.id;
  if (!recruiterId || !seekerId) return "skipped: no demo accounts";

  const first = await db.query.jobs.findFirst({ where: eq(jobs.id, SAMPLE_JOBS[0].id) });
  if (first && isSameDay(first.deadline, inDays(SAMPLE_JOBS[0].closesInDays))) {
    return "already fresh";
  }

  await removeVisitorsWork(recruiterId, seekerId);
  await putCompaniesAndJobs(recruiterId);
  await putApplications(seekerId);
  return "refreshed";
};

const removeVisitorsWork = async (recruiterId: string, seekerId: string) => {
  const jobIds = SAMPLE_JOBS.map((job) => job.id);
  const companyIds = SAMPLE_JOBS.map((job) => job.company.id);

  await db.delete(jobs).where(and(eq(jobs.postedBy, recruiterId), notInArray(jobs.id, jobIds)));
  await db
    .delete(company)
    .where(and(eq(company.createdBy, recruiterId), notInArray(company.id, companyIds)));
  await db.delete(applicants).where(eq(applicants.userId, seekerId));
  await db.delete(appliedAsRecruiter).where(eq(appliedAsRecruiter.userId, seekerId));
};

const putCompaniesAndJobs = async (recruiterId: string) => {
  const [places, kinds, levels, skillIds] = await Promise.all([
    db.select().from(jobLocations),
    db.select().from(jobTypes),
    db.select().from(experienceLevels),
    putSkills(recruiterId),
  ]);
  const idOf = (rows: { id: string; value: string }[], value: string) => {
    const row = rows.find((row) => row.value === value);
    if (!row) throw new Error(`The sample jobs need "${value}", but it isn't in the database`);
    return row.id;
  };

  for (const sample of SAMPLE_JOBS) {
    const { id: companyId, ...about } = sample.company;
    const companyRow = {
      ...about,
      email: `hello@${new URL(about.website).host}`,
      phone: null,
      logoUrl: null,
      createdBy: recruiterId,
      approved: "APPROVED" as const,
    };
    await db
      .insert(company)
      .values({ id: companyId, ...companyRow })
      .onConflictDoUpdate({ target: company.id, set: companyRow });

    const jobRow = {
      title: sample.title,
      description: `<p>${sample.about}</p><h2>What you do</h2><ul>${sample.tasks
        .map((task) => `<li>${task}</li>`)
        .join("")}</ul>`,
      salary: sample.salary,
      currencyType: "INR" as const,
      companyId,
      postedBy: recruiterId,
      jobLocationId: idOf(places, sample.place),
      jobTypeId: idOf(kinds, sample.kind),
      experienceLevelId: idOf(levels, sample.level),
      postedDate: subDays(new Date(), sample.postedDaysAgo),
      deadline: inDays(sample.closesInDays),
      status: "OPEN" as const,
      approved: "APPROVED" as const,
    };
    await db
      .insert(jobs)
      .values({ id: sample.id, ...jobRow })
      .onConflictDoUpdate({ target: jobs.id, set: jobRow });

    await db.delete(jobSkills).where(eq(jobSkills.jobId, sample.id));
    await db
      .insert(jobSkills)
      .values(sample.skills.map((label) => ({ jobId: sample.id, skillId: skillIds.get(label)! })));
  }
};

/** Finds the skills of the sample jobs and adds the missing ones. */
const putSkills = async (createdBy: string) => {
  const labels = Array.from(new Set(SAMPLE_JOBS.flatMap((job) => job.skills)));
  const known = await db.select().from(skills).where(inArray(skills.label, labels));
  const missing = labels.filter((label) => !known.some((skill) => skill.label === label));

  const added = missing.length
    ? await db
        .insert(skills)
        .values(missing.map((label) => ({ label, value: slug(label), createdBy })))
        .returning()
    : [];

  return new Map([...known, ...added].map(({ id, label }) => [label, id]));
};

const putApplications = async (seekerId: string) => {
  const people = SAMPLE_PEOPLE.map(({ name, applied }) => ({
    id: `sample-person-${slug(name)}`,
    name,
    applied,
  }));

  await db
    .insert(users)
    .values(
      people.map(({ id, name }) => ({ id, name, email: `${slug(name)}@example.com` }))
    )
    .onConflictDoNothing();

  const applications = [...people, { id: seekerId, applied: DEMO_APPLICATIONS }].flatMap(
    ({ id: userId, applied }) =>
      applied.map(([jobId, status, daysAgo]) => ({
        id: `sample-${userId}-${jobId}`,
        userId,
        job_id: jobId,
        status,
        appliedDate: subDays(new Date(), daysAgo),
      }))
  );

  for (const { id, ...application } of applications) {
    await db
      .insert(applicants)
      .values({ id, ...application })
      .onConflictDoUpdate({ target: applicants.id, set: application });
  }
};
