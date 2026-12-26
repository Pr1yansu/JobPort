import { db } from "@/config/db";
import { experienceLevels, jobLocations, jobTypes } from "@/db/job-schema";
import { users } from "@/db/users-schema";
import { DEMO_PASSWORD } from "@/features/auth/demo-roles";
import { refreshDemo } from "@/features/demo/refresh";
import { hashPassword } from "@/lib/password";

/**
 * Fills an empty database: the demo accounts, what a job can be, and the sample jobs.
 * Rows that are already there stay as they are. To start over, run `npm run db:reset` first.
 */

const ACCOUNTS = [
  { id: "demo-admin", name: "Demo Admin", email: "admin@demo.com", role: "ADMIN" as const },
  { id: "demo-recruiter", name: "Demo Recruiter", email: "recruiter@demo.com", role: "RECRUITER" as const },
  { id: "demo-user", name: "Demo User", email: "user@demo.com", role: "USER" as const },
];

const LEVELS = [
  { label: "Intern", value: "intern", description: "Still learning" },
  { label: "Junior", value: "junior", description: "1 to 2 years" },
  { label: "Mid", value: "mid", description: "3 to 5 years" },
  { label: "Senior", value: "senior", description: "6 years and more" },
];

const KINDS = [
  { label: "Full-time", value: "fulltime" },
  { label: "Part-time", value: "parttime" },
  { label: "Contract", value: "contract" },
  { label: "Internship", value: "internship" },
];

const PLACES = [
  { label: "Remote", value: "remote" },
  { label: "On site", value: "onsite" },
  { label: "Hybrid", value: "hybrid" },
];

const seed = async () => {
  const password = hashPassword(DEMO_PASSWORD);
  await db
    .insert(users)
    .values(ACCOUNTS.map((account) => ({ ...account, password })))
    .onConflictDoNothing();

  const existing = await db.select().from(experienceLevels).limit(1);
  if (!existing.length) {
    const createdBy = ACCOUNTS[0].id;
    const owned = <Row,>(rows: Row[]) => rows.map((row) => ({ ...row, createdBy }));
    await db.insert(experienceLevels).values(owned(LEVELS));
    await db.insert(jobTypes).values(owned(KINDS));
    await db.insert(jobLocations).values(owned(PLACES));
  }

  console.log(`Sample jobs: ${await refreshDemo()}`);
};

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
});
