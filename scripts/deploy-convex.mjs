/**
 * Runs after `next build` on Vercel (see vercel.json) and puts the resume functions in convex/
 * live together with the site. If this fails, the build fails and the old version stays up.
 */
import { spawnSync } from "node:child_process";

const { VERCEL_ENV, CONVEX_DEPLOY_KEY = "", NEXT_PUBLIC_CONVEX_URL } = process.env;

// "prod:quick-fox-123|secret" belongs to https://quick-fox-123.convex.cloud
const keyIsFor = CONVEX_DEPLOY_KEY.split("|")[0].split(":").pop();
const siteUses = NEXT_PUBLIC_CONVEX_URL && new URL(NEXT_PUBLIC_CONVEX_URL).hostname.split(".")[0];
const matches = !!keyIsFor && keyIsFor === siteUses;

if (VERCEL_ENV !== "production") {
  console.log(`Convex: nothing to release from a preview. Key fits the site: ${matches}`);
  process.exit(0);
}

if (!matches) {
  console.error("Convex: CONVEX_DEPLOY_KEY is missing or belongs to another deployment than the site.");
  process.exit(1);
}

const { status } = spawnSync("npx", ["convex", "deploy"], { stdio: "inherit" });
process.exit(status ?? 1);
