import { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { PostJobForm } from "@/features/jobs/components/post-job-form";

export const metadata: Metadata = { title: "Post a job" };

const PostJob = () => (
  <div className="flex flex-col gap-9">
    <PageTitle>Post a job</PageTitle>
    <PostJobForm />
  </div>
);

export default PostJob;
