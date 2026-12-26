"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Mast } from "@/components/flags/mast";
import { RichText } from "@/components/rich-text";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApplicationFor } from "@/features/applications/api/use-applications";
import { cityOf } from "@/utils/place";
import { useGetJobDetails } from "../api/use-job";
import { ApplyBar } from "./apply-bar";
import { factsOf, JobFacts } from "./job-facts";
import { JobSkills } from "./job-skills";

/** One job on a page of its own: what phones open, and what a shared link shows. */
export function JobPage({ id }: { id: string }) {
  const { data, isPending } = useGetJobDetails(id);
  const applied = !!useApplicationFor(id);
  const job = data?.job;

  if (isPending) return <Skeleton className="h-[70vh] rounded-[22px]" />;

  if (!job) {
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <h1 className="text-4xl font-bold tracking-[-0.035em]">This job is gone</h1>
        <p className="text-lg text-soft">It closed, or the company took it down.</p>
        <Button asChild>
          <Link href="/dashboard/jobs">See open jobs</Link>
        </Button>
      </div>
    );
  }

  const city = cityOf(job.company.address);

  return (
    <article className="-mx-5 -mt-6 bg-card md:mx-auto md:mt-0 md:max-w-3xl md:overflow-hidden md:rounded-[22px]">
      <div className="relative h-60 overflow-hidden bg-sky md:h-72">
        <Link
          href="/dashboard/jobs"
          aria-label="Back to all jobs"
          className="absolute left-3 top-3 z-10 grid size-12 place-items-center rounded-full hover:bg-white/50"
        >
          <ArrowLeft className="size-6" strokeWidth={2.4} />
        </Link>
        <Mast
          name={job.company.name}
          logoUrl={job.company.logoUrl}
          raised={applied}
          size={128}
          className="absolute bottom-0 left-1/2 top-7 -ml-[66px] w-36"
        />
      </div>
      <div className="flex flex-col gap-5 px-5 pb-8 pt-6 md:px-10 md:pb-10 md:pt-8">
        <header className="flex flex-col gap-1.5">
          <p className="text-[15px] text-soft md:text-[17px]">
            {job.company.name}
            {city && ` in ${city}`}
          </p>
          <h1 className="text-balance text-[34px] font-bold leading-[1.04] tracking-[-0.035em] md:text-[46px]">
            {job.title}
          </h1>
        </header>
        <JobFacts {...factsOf(job)} />
        <RichText html={job.description} className="text-base leading-normal md:text-lg" />
        <JobSkills skills={job.jobSkills.map(({ skill }) => skill)} />
        <p className="text-[15px] text-soft">Posted by {job.postedByUser.name}</p>
      </div>
      <ApplyBar
        job={job}
        className="sticky bottom-0 bg-card px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3.5 md:px-10 md:pb-10"
      />
    </article>
  );
}
