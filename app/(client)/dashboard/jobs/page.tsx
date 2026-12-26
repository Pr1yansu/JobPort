import { Metadata } from "next";
import { Suspense } from "react";
import { JobsBoard } from "@/features/jobs/components/jobs-board";

export const metadata: Metadata = { title: "Jobs" };

const Jobs = () => (
  <Suspense>
    <JobsBoard />
  </Suspense>
);

export default Jobs;
