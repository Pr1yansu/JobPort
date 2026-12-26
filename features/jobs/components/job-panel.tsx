"use client";

import { Mast } from "@/components/flags/mast";
import { RichText } from "@/components/rich-text";
import { useApplicationFor } from "@/features/applications/api/use-applications";
import { cityOf } from "@/utils/place";
import { Job } from "../job";
import { ApplyBar } from "./apply-bar";
import { factsOf, JobFacts } from "./job-facts";
import { JobSkills } from "./job-skills";

/** The picked job, beside the list. Applying raises the company's flag. */
export function JobPanel({ job }: { job: Job }) {
  const applied = !!useApplicationFor(job.id);
  const city = cityOf(job.company.address);

  return (
    <article className="flex h-[calc(100vh-13.5rem)] max-h-[760px] min-h-[560px] gap-7 rounded-[22px] bg-card p-10">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className="-mr-4 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pr-4 [scrollbar-width:thin]">
          <header className="flex flex-col gap-2.5">
            <p className="text-[17px] text-soft">
              {job.company.name}
              {city && ` in ${city}`}
            </p>
            <h2 className="text-balance text-[40px] font-bold leading-[1.04] tracking-[-0.035em] xl:text-[46px]">
              {job.title}
            </h2>
          </header>
          <JobFacts {...factsOf(job)} />
          <RichText html={job.description} className="max-w-[56ch] text-lg leading-[1.55]" />
          <JobSkills skills={job.jobSkills.map(({ skill }) => skill)} />
        </div>
        <div className="flex flex-col gap-4">
          <ApplyBar job={job} />
          <p className="text-[15px] text-soft">Posted by {job.postedByUser.name}</p>
        </div>
      </div>
      <Mast
        key={job.id}
        name={job.company.name}
        logoUrl={job.company.logoUrl}
        raised={applied}
        className="w-[104px] flex-none"
      />
    </article>
  );
}
