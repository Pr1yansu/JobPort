"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageTitle } from "@/components/page-title";
import { CompanyMark } from "@/components/flags/company-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { inWords, upperFirst } from "@/utils/count";
import { closesSoon, daysLeft, leftText } from "@/utils/deadline";
import { useGetPostedJobs } from "../api/use-job";
import { PostedJob } from "../job";

const STEPS = [
  { name: "Applied", status: "APPLIED" },
  { name: "Interview", status: "INTERVIEWED" },
  { name: "Offer", status: "OFFERED" },
] as const;

/** The jobs somebody posted, open ones first, with how many people stand at each step. */
export function PostedJobs() {
  const { data, isPending } = useGetPostedJobs();

  if (isPending) {
    return (
      <div className="flex flex-col gap-9" aria-busy="true">
        <Skeleton className="h-14 w-full max-w-md" />
        <Skeleton className="h-[480px] rounded-[22px]" />
      </div>
    );
  }

  const jobs = data?.jobs ?? [];
  const isOpen = (job: PostedJob) => job.status !== "CLOSED" && daysLeft(job.deadline) >= 0;
  const open = jobs.filter(isOpen);
  const closed = jobs.filter((job) => !isOpen(job));

  return (
    <div className="flex flex-col gap-9">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <PageTitle>
          {upperFirst(inWords(open.length, "job"))} open
          {closed.length > 0 && `, ${inWords(closed.length, "closed", "closed")}`}
        </PageTitle>
        <Button asChild>
          <Link href="/dashboard/post-job">Post a job</Link>
        </Button>
      </div>
      {jobs.length > 0 && (
        <ul className="divide-y divide-line rounded-[22px] bg-card px-5 md:px-8">
          {[...open, ...closed].map((job) => (
            <PostedJobRow key={job.id} job={job} open={isOpen(job)} />
          ))}
        </ul>
      )}
    </div>
  );
}

const PostedJobRow = ({ job, open }: { job: PostedJob; open: boolean }) => (
  <li>
    <Link
      href={`/dashboard/applicants?job=${job.id}`}
      className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-5 lg:grid-cols-[auto_minmax(0,1fr)_7rem_auto_1.5rem] lg:gap-x-6"
    >
      <CompanyMark name={job.company.name} logoUrl={job.company.logoUrl} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <strong className="text-lg leading-snug tracking-[-0.01em] group-hover:text-blue">
          {job.title}
        </strong>
        <span className="truncate text-[15px] text-soft">
          {job.company.name}, {job.jobLocation.label.toLowerCase()}
        </span>
      </span>
      <span className="col-start-2 lg:col-start-auto">
        <Badge variant={open && closesSoon(job.deadline) ? "soon" : "plain"}>
          {open ? leftText(job.deadline) : "Closed"}
        </Badge>
      </span>
      <span className="col-start-2 grid grid-cols-3 gap-5 lg:col-start-auto lg:gap-8">
        {STEPS.map(({ name, status }) => (
          <span key={status} className="flex flex-col">
            <strong className="text-[22px] tabular-nums leading-tight">
              {job.applicants.filter((person) => (person.status ?? "APPLIED") === status).length}
            </strong>
            <span className="text-sm text-soft">{name}</span>
          </span>
        ))}
      </span>
      <ArrowRight className="hidden size-5 text-soft transition-transform group-hover:translate-x-1 group-hover:text-ink lg:block" />
    </Link>
  </li>
);
