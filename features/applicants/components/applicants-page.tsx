"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CompanyMark } from "@/components/flags/company-mark";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetPostedJobs } from "@/features/jobs/api/use-job";
import { PostedJob } from "@/features/jobs/job";
import { inWords, upperFirst } from "@/utils/count";
import { closesIn, daysLeft } from "@/utils/deadline";
import { useApplicants } from "../api/use-applicants";
import { ApplicantsBoard } from "./applicants-board";
import { JobChooser } from "./job-chooser";

const closingText = ({ deadline }: PostedJob) => {
  const left = daysLeft(deadline);
  if (left < 0) return "The job is closed.";
  return left === 0 ? "The job closes today." : `The job closes in ${closesIn(deadline)}.`;
};

/** Starts with the job that has the most people waiting. */
const mostWaiting = (jobs: PostedJob[]) =>
  [...jobs].sort((a, b) => b.applicants.length - a.applicants.length)[0];

export function ApplicantsPage() {
  const { data: received, isPending: loadingPeople } = useApplicants();
  const { data: posted, isPending: loadingJobs } = useGetPostedJobs();
  const pickedId = useSearchParams().get("job");

  if (loadingPeople || loadingJobs) {
    return (
      <div className="flex flex-col gap-8" aria-busy="true">
        <Skeleton className="h-[72px] w-full max-w-xl" />
        <div className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[480px] rounded-[18px]" />
          ))}
        </div>
      </div>
    );
  }

  const jobs = posted?.jobs ?? [];
  const job = jobs.find(({ id }) => id === pickedId) ?? mostWaiting(jobs);

  if (!job) {
    return (
      <div className="flex flex-col items-start gap-5 py-6">
        <h1 className="text-[42px] font-bold tracking-[-0.035em]">Post your first job</h1>
        <p className="max-w-[44ch] text-lg text-soft">
          The people who apply show up here, and you sort them with one tap.
        </p>
        <Button asChild size="lg">
          <Link href="/dashboard/post-job">Post a job</Link>
        </Button>
      </div>
    );
  }

  const people = (received?.applicants ?? []).filter(({ jobId }) => jobId === job.id);

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="flex items-center gap-4 md:gap-[22px]">
          <CompanyMark
            name={job.company.name}
            logoUrl={job.company.logoUrl}
            size={72}
            className="max-md:!size-14"
          />
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[30px] font-bold leading-[1.04] tracking-[-0.035em] md:text-[42px]">
              {job.title}
            </h1>
            <p className="text-soft md:text-[17px]">
              {upperFirst(inWords(people.length, "person", "people"))} applied. {closingText(job)}
            </p>
          </div>
        </div>
        {jobs.length > 1 && (
          <JobChooser
            jobs={jobs}
            onPick={(id) => window.history.replaceState(null, "", `?job=${id}`)}
          />
        )}
      </div>
      <ApplicantsBoard key={job.id} people={people} />
    </div>
  );
}
