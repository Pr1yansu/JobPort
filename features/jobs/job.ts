import { InferResponseType } from "hono";
import { client } from "@/lib/rpc";

/** A job as the list gives it, with its company, place, kind and skills. */
export type Job = InferResponseType<(typeof client.api.data.jobs)["$get"]>["jobs"][number];

/** A job as the person who posted it sees it, with who applied. */
export type PostedJob = InferResponseType<
  (typeof client.api.data.jobs.get)["posted-jobs"]["$get"]
>["jobs"][number];
