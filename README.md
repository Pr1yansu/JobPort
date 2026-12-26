# JobPort

A job marketplace. Candidates find jobs, apply and build a resume. Recruiters manage their company and its openings once an admin approves them.

[Open the live site](https://job-port-mocha.vercel.app)

## Features
- Auth with NextAuth (Credentials + providers)
- Drizzle ORM on Neon Postgres
- Rich job filters, bookmarking, and applications
- Recruiter flow with company approvals
- Payments (Razorpay integration)
- Convex-backed resume builder (data seeded separately in Convex)
- Seed scripts with Faker and Unsplash Source images

## Tech Stack
- Next.js 14, React 18, TypeScript, Tailwind
- NextAuth, Drizzle ORM, Neon (Postgres)
- Hono + React Query
- Convex (resume features)
- Razorpay

## Getting Started
Ensure `.env` contains:

```
DATABASE_URL=postgresql://...  # Neon connection
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret
AUTH_GITHUB_ID=...
AUTH_GITHUB_SECRET=...
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...
AUTH_FACEBOOK_ID=...
AUTH_FACEBOOK_SECRET=...
```

Install and run locally (PowerShell):

```powershell
npm install --legacy-peer-deps
npm run run:migration
npm run dev
```

Visit http://localhost:3000

## Database Seeding

Seeding uses Drizzle on Postgres. It clears all existing data first, then inserts demo data.

Commands (PowerShell):

```powershell
npm run db:reset  # clear with per-table counts
npm run db:seed   # clear + seed with per-table insert counts
```

Seeds include:
- Users (Admin, Recruiter, User) with demo credentials
- Experience Levels, Job Types, Job Locations
- Skills, Companies (Unsplash Source logos)
- Jobs, Job-Skills, Applicants
- Recruiter Applications, Orders

Demo credentials (also shown on the login page):
- Admin: `admin@demo.com` / `demo1234`
- Recruiter: `recruiter@demo.com` / `demo1234`
- User: `user@demo.com` / `demo1234`

Images are link-only via Unsplash Source.

## SEO & Metadata
- Global metadata configured in `app/layout.tsx` (title template, OpenGraph, Twitter card, canonical, robots, theme color, viewport).
- Set `NEXT_PUBLIC_APP_URL` in `.env` to generate correct canonical/OG URLs.

## Deploy
- Provision a Neon PostgreSQL instance and set `DATABASE_URL`.
- Set NextAuth provider secrets and `NEXTAUTH_SECRET`.
- Build and start:

```powershell
npm run build
npm start
```

## Scripts
- `dev` — run dev server
- `build` — production build
- `start` — start production server
- `run:migration` — apply Drizzle migrations
- `db:reset` — clear all tables with counts
- `db:seed` — full reseed with logs

## Database Keep-Alive & Health Ping

Neon serverless Postgres databases automatically go to sleep during periods of low usage. To keep the database warm and prevent cold-start delays:

- **Endpoints**:
  - `GET /api/ping`
  - `GET /api/health`
  - `GET /api/data/ping`
- **Response**:
  ```json
  {
    "success": true,
    "message": "Database is alive and responsive",
    "status": "healthy",
    "database": "connected",
    "latencyMs": 35,
    "timestamp": "2026-07-26T07:16:56.000Z"
  }
  ```
- **Automated Keep-Alive**:
  - **Vercel Cron**: `vercel.json` is set to `0 0 * * *` (once per day) to comply with Vercel Hobby plan limits.
  - **External Uptime Services (Recommended for Frequent Pings)**: For 5-10 minute pings to keep Neon Postgres warm continuously, configure `https://<your-domain>/api/ping` on free uptime services such as [cron-job.org](https://cron-job.org), [UptimeRobot](https://uptimerobot.com), or GitHub Actions.


