import { users } from "@/db/users-schema";

/**
 * What the API may tell one person about another.
 * Never answer with a whole row of the user table: it holds the password hash.
 */

/** For relations: `with: { postedByUser: { columns: shownPerson } }`. */
export const shownPerson = { id: true, name: true, image: true } as const;

/** For the admin's list of users. */
export const listedPerson = {
  id: users.id,
  name: users.name,
  email: users.email,
  image: users.image,
  role: users.role,
  isBanned: users.isBanned,
  premium: users.premium,
};

const DEMO_ACCOUNTS = ["admin@demo.com", "recruiter@demo.com", "user@demo.com"];

/** Everybody knows the password of these accounts, so they may look but not touch. */
export function isDemoAccount(email?: string | null) {
  return !!email && DEMO_ACCOUNTS.includes(email);
}

/** "someone@gmail.com" becomes "s•••@gmail.com". */
export function maskEmail(email: string) {
  const [name, host] = email.split("@");
  return `${name.slice(0, 1)}•••@${host}`;
}
