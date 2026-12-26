import { Metadata } from "next";
import { PostedJobs } from "@/features/jobs/components/posted-jobs";

export const metadata: Metadata = { title: "Posted jobs" };

const Posted = () => <PostedJobs />;

export default Posted;
