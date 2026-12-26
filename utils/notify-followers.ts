import { eq, inArray } from "drizzle-orm";
import { db } from "@/config/db";
import { company } from "@/db/job-schema";
import { users } from "@/db/users-schema";
import { sendMail } from "./mail";

/** Tells everybody who follows a company that it has a new job. */
export const notifyFollowers = async (companyId: string, jobTitle: string) => {
  const hiring = await db.query.company.findFirst({
    where: eq(company.id, companyId),
    columns: { name: true, followers: true },
  });
  if (!hiring?.followers?.length) return;

  const followers = await db
    .select({ email: users.email })
    .from(users)
    .where(inArray(users.id, hiring.followers));

  await Promise.all(
    followers.map(({ email }) =>
      sendMail({
        to: email,
        subject: `${hiring.name} has a new job`,
        text: `${hiring.name} is looking for: ${jobTitle}. You get this mail because you follow them on JobPort.`,
      })
    )
  );
};
