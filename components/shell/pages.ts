export type Role = "USER" | "RECRUITER" | "ADMIN";

export type Page = {
  name: string;
  href: string;
  /** For the tab bar on phones, where a long name doesn't fit. */
  short?: string;
};

const jobs: Page = { name: "Jobs", href: "/dashboard/jobs" };
const applications: Page = { name: "Applications", href: "/dashboard/applications" };
const resume: Page = { name: "Resume", href: "/dashboard/resume" };
const companies: Page = { name: "Companies", href: "/dashboard/company" };
const applicants: Page = { name: "Applicants", href: "/dashboard/applicants" };
const postedJobs: Page = { name: "Posted jobs", href: "/dashboard/posted-jobs", short: "Posted" };
const postJob: Page = { name: "Post a job", href: "/dashboard/post-job", short: "Post" };
const oneByOne: Page = { name: "One at a time", href: "/dashboard/suggestions" };
const users: Page = { name: "Users", href: "/dashboard/users" };

/** What each role sees in the bar. The first page is where they land after signing in. */
export const MAIN_PAGES: Record<Role, Page[]> = {
  USER: [jobs, applications, resume, companies],
  RECRUITER: [applicants, postedJobs, postJob, companies],
  ADMIN: [companies, users, jobs, postedJobs, applicants],
};

/** Pages a role needs less often. They sit in the account menu. */
export const MORE_PAGES: Record<Role, Page[]> = {
  USER: [oneByOne],
  RECRUITER: [jobs, resume],
  ADMIN: [postJob, resume],
};

export const homeOf = (role: Role | null | undefined) => MAIN_PAGES[role ?? "USER"][0].href;
