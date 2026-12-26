# JobPort

A job board where every job shows its pay and the day it closes. People apply with one tap and follow each step up to the offer. Companies post jobs and sort who applied.

**[Open JobPort](https://job-port-mocha.vercel.app)** and pick a role on the first screen. No account needed.

## What it does

**Looking for work**
- A list of open jobs with the closing date on each, filters and a search
- Apply with one tap, take it back, or save a job for later
- Every application with the step it has reached
- A resume editor that saves while you type, with a link to share and a page to print
- Premium: open jobs one at a time, sorted by the skills of the jobs you liked

**Hiring**
- A company page people can follow
- Post a job and see it next to the form as you write
- Applicants in four columns, from applied to offer

**Running the site**
- People who asked to hire, companies and accounts

The flags are the international signal flags sailors use. A company without a logo gets the flag of its first letter.

## Built with

| Part | Tools |
| --- | --- |
| Site | Next.js 14, React 18, TypeScript, Tailwind |
| API | Hono inside Next.js, typed on both sides, with React Query |
| Data | PostgreSQL on Neon, Drizzle |
| Resumes | Convex, so two people can edit one resume at once |
| Sign-in | Auth.js with password, Google, GitHub or Facebook |
| Payment | Razorpay |

## Where things are

```
app/            pages, thin on purpose
features/       one folder per topic: its API route, hooks and components
components/     shared parts: flags, navigation, form fields
convex/         the functions behind the resumes
db/             tables
features/demo/  the sample companies and jobs
```

Who may see what is decided on the server:
- `lib/people.ts` lists what one person may learn about another
- `convex/access.ts` lets only the owner and invited people open a resume. The site signs a short-lived token (`features/resumes/server/token.ts`) and Convex checks it.

## Run it

You need Node 20, a PostgreSQL database on [Neon](https://neon.tech) and a [Convex](https://convex.dev) project.

```bash
npm install --legacy-peer-deps
cp .env.example .env        # fill in the values
npm run run:migration
npm run db:seed             # demo accounts and sample jobs
npm run dev
```

Convex reads the keys for the resume tokens from the site's address in `convex/auth.config.ts`. For your own copy, put your address there.

`npm run db:reset` empties every table. `npm run db:seed` never deletes anything.

## The demo

Three accounts are open to everybody: `user@demo.com`, `recruiter@demo.com` and `admin@demo.com`, all with the password `demo1234`. They can look at everything, but they can't change other people's accounts.

Once a day Vercel calls `/api/ping`. It keeps the database awake, moves the closing dates of the sample jobs forward and removes what visitors posted (`features/demo/refresh.ts`).

## Release

Vercel builds `main`. After the build, `scripts/deploy-convex.mjs` releases the Convex functions, so both always fit together. Previews of pull requests don't touch Convex.
