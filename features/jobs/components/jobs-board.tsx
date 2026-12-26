"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApplications } from "@/features/applications/api/use-applications";
import { useBookmark } from "@/hooks/use-bookmark";
import { useGetJob } from "../api/use-job";
import { Job } from "../job";
import { useJobFilter } from "../use-job-filter";
import { JobFilters } from "./job-filters";
import { JobList } from "./job-list";
import { JobPanel } from "./job-panel";

const NO_JOBS: Job[] = [];

/** From this width on, the picked job stands beside the list. Below it, a job is a page of its own. */
const isWide = () => window.matchMedia("(min-width: 1024px)").matches;

export function JobsBoard() {
  const { data, isPending } = useGetJob();
  const jobs = data?.jobs ?? NO_JOBS;
  const { found, clear, choices, only, setOnly, words, setWords } = useJobFilter(jobs);

  const pickedId = useSearchParams().get("job");
  const picked = found.find((job) => job.id === pickedId) ?? found[0];

  const { data: sent } = useApplications();
  const appliedIds = useMemo(
    () => new Set(sent?.applications.map(({ job }) => job?.id)),
    [sent]
  );
  const { bookmarks } = useBookmark();
  const savedIds = useMemo(() => new Set(bookmarks.map(({ id }) => id)), [bookmarks]);

  const pick = (event: React.MouseEvent, job: Job) => {
    if (!isWide() || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    // Keeps the address shareable without asking the server for the page again.
    window.history.replaceState(null, "", `?job=${job.id}`);
  };

  if (isPending) return <BoardSkeleton />;

  return (
    <div className="flex flex-col gap-6 md:gap-7">
      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:gap-y-5">
        <h1 className="flex-1 whitespace-nowrap text-4xl font-bold leading-none tracking-[-0.035em] md:text-[40px]">
          {found.length === 1 ? "1 job open" : `${found.length} jobs open`}
        </h1>
        <JobFilters
          choices={choices}
          only={only}
          words={words}
          onOnly={setOnly}
          onWords={setWords}
        />
      </div>
      {picked ? (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div className="md:-mx-[18px] lg:mr-0">
            <JobList
              jobs={found}
              pickedId={picked.id}
              appliedIds={appliedIds}
              savedIds={savedIds}
              onPick={pick}
            />
          </div>
          <div className="sticky top-24 hidden lg:block">
            <JobPanel job={picked} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4 py-8">
          <p className="text-lg">
            {jobs.length ? "No open job matches that." : "No job is open right now."}
          </p>
          {jobs.length > 0 && (
            <Button variant="outline" onClick={clear}>
              Show all jobs
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

const BoardSkeleton = () => (
  <div className="flex flex-col gap-7" aria-busy="true">
    <Skeleton className="h-10 w-64" />
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div className="flex flex-col gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[76px]" />
        ))}
      </div>
      <Skeleton className="hidden h-[640px] rounded-[22px] lg:block" />
    </div>
  </div>
);
