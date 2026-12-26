"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetJob } from "@/features/jobs/api/use-job";
import { useBookmark } from "@/hooks/use-bookmark";
import { inWords, upperFirst } from "@/utils/count";
import { Application, useApplications } from "../api/use-applications";
import { ApplicationCard } from "./application-card";
import { SavedJobs } from "./saved-jobs";

/** "Three applications, one interview" */
const headline = (applications: Application[]) => {
  const at = (status: string) => applications.filter((sent) => sent.status === status).length;
  const parts = [inWords(applications.length, "application")];
  if (at("INTERVIEWED")) parts.push(inWords(at("INTERVIEWED"), "interview"));
  if (at("OFFERED")) parts.push(inWords(at("OFFERED"), "offer"));
  return upperFirst(parts.join(", "));
};

export function ApplicationsPage() {
  const { data, isPending } = useApplications();
  const { data: open } = useGetJob();
  const { bookmarks } = useBookmark();

  if (isPending) {
    return (
      <div className="flex flex-col gap-8" aria-busy="true">
        <Skeleton className="h-14 w-full max-w-lg" />
        <Skeleton className="h-40 rounded-[18px]" />
        <Skeleton className="h-40 rounded-[18px]" />
      </div>
    );
  }

  const applications = data?.applications ?? [];
  const sentIds = new Set(applications.map(({ job }) => job?.id));
  const savedIds = new Set(bookmarks.map(({ id }) => id));
  const saved = (open?.jobs ?? []).filter((job) => savedIds.has(job.id) && !sentIds.has(job.id));

  return (
    <div className="flex flex-col gap-7 md:gap-8">
      <h1 className="max-w-[18ch] text-balance text-4xl font-bold leading-[1.02] tracking-[-0.04em] md:text-[52px]">
        {applications.length ? headline(applications) : "Nothing sent yet"}
      </h1>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)] lg:gap-8">
        {applications.length ? (
          <div className="flex flex-col gap-3.5">
            {applications.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-5">
            <p className="max-w-[44ch] text-lg text-soft">
              Send your first application and its flag goes up here. You see each step, from applied
              to offer.
            </p>
            <Button asChild size="lg">
              <Link href="/dashboard/jobs">See open jobs</Link>
            </Button>
          </div>
        )}
        <SavedJobs jobs={saved} />
      </div>
    </div>
  );
}
