import { eq } from "drizzle-orm";
import { db } from "@/config/db";
import { users } from "@/db/users-schema";
import { isDemoAccount } from "@/lib/people";
import { sendMail } from "@/utils/mail";

/** Tells the admins that somebody would like to hire. Visitors of the demo don't fill their inbox. */
export const mailAdmins = async ({ name, email }: { name?: string | null; email?: string | null }) => {
  if (isDemoAccount(email)) return;

  const admins = await db.select({ email: users.email }).from(users).where(eq(users.role, "ADMIN"));

  await Promise.all(
    admins
      .filter((admin) => !isDemoAccount(admin.email))
      .map((admin) =>
        sendMail({
          to: admin.email,
          subject: `${name} would like to hire on JobPort`,
          text: `${name} (${email}) asked to post jobs. Decide on the page Users, under "Want to hire".`,
        })
      )
  );
};
