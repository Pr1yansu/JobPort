import { Metadata } from "next";
import { JobPage } from "@/features/jobs/components/job-page";

export const metadata: Metadata = { title: "Job" };

const JobDetail = ({ params }: { params: { jobId: string } }) => <JobPage id={params.jobId} />;

export default JobDetail;
