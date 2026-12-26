import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { handle } from "hono/vercel";

import applicationRoute from "@/features/applications/server/route";
import authRoute from "@/features/auth/server/route";
import jobRoute from "@/features/jobs/server/route";
import companyRoute from "@/features/companies/server/route";
import resumeRoute from "@/features/resumes/server/route";
import usersRoute from "@/features/users/server/route";
import paymentRoute from "@/features/payment/server/route";

const app = new Hono().basePath("/api");

const routes = app
  .route("/data/users", authRoute)
  .route("/data/jobs", jobRoute)
  .route("/data/applications", applicationRoute)
  .route("/data/companies", companyRoute)
  .route("/data/users", usersRoute)
  .route("/data/payment", paymentRoute)
  .route("/data/resumes", resumeRoute);

app.notFound((c) => c.text("Not Found", 404));
app.onError((err, c) => {
  if (err instanceof HTTPException) return err.getResponse();

  console.error(err);
  return c.text("Internal Server Error", 500);
});

export const GET = handle(routes);
export const POST = handle(routes);
export const PUT = handle(routes);
export const PATCH = handle(routes);
export const DELETE = handle(routes);

export type AppType = typeof routes;
