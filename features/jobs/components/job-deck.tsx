"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CompanyMark } from "@/components/flags/company-mark";
import { RichText } from "@/components/rich-text";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApplications } from "@/features/applications/api/use-applications";
import { useBookmark } from "@/hooks/use-bookmark";
import { inWords } from "@/utils/count";
import { nameAndCity } from "@/utils/place";
import { useGetJob } from "../api/use-job";
import { rankJobs } from "../rank-jobs";
import { factsOf, JobFacts } from "./job-facts";
import { JobSkills } from "./job-skills";

/** How far a card must be pulled before it goes. */
const PULL = 120;

type Way = "left" | "right";

/** Open jobs one at a time: to the right to save, to the left to skip. */
export function JobDeck() {
  const { data, isPending } = useGetJob();
  const { data: sent, isPending: loadingSent } = useApplications();
  const { bookmarks, addBookmark } = useBookmark();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [way, setWay] = useState<Way>("left");

  const liked = new Set([
    ...bookmarks.map(({ id }) => id),
    ...(sent?.applications ?? []).map(({ job }) => job?.id),
  ]);
  const left = rankJobs(data?.jobs ?? [], liked).filter(({ job }) => !skipped.includes(job.id));
  const top = left[0];

  const decide = (way: Way) => {
    if (!top) return;
    setWay(way);
    if (way === "right") addBookmark({ id: top.job.id });
    else setSkipped((ids) => [...ids, top.job.id]);
  };

  useEffect(() => {
    const onKey = ({ key }: KeyboardEvent) => {
      if (key === "ArrowRight") decide("right");
      if (key === "ArrowLeft") decide("left");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (isPending || loadingSent) {
    return <Skeleton className="mx-auto h-[600px] max-w-2xl rounded-[22px]" />;
  }

  if (!top) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-start gap-5 py-10">
        <h1 className="text-4xl font-bold tracking-[-0.035em]">That was the last one</h1>
        <p className="text-lg text-soft">You have looked at every open job.</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/dashboard/applications">See what you saved</Link>
          </Button>
          {skipped.length > 0 && (
            <Button variant="outline" onClick={() => setSkipped([])}>
              Show skipped jobs again
            </Button>
          )}
        </div>
      </div>
    );
  }

  const { job, shared } = top;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 overflow-x-clip">
      <p className="text-center text-soft">
        {shared
          ? `Shares ${inWords(shared, "skill")} with jobs you liked`
          : `${left.length} to look at. Save some, and the next ones follow your skills.`}
      </p>
      <div className="grid">
        <AnimatePresence custom={way} initial={false}>
          <motion.article
            key={job.id}
            custom={way}
            drag="x"
            dragSnapToOrigin
            dragElastic={0.7}
            dragConstraints={{ left: 0, right: 0 }}
            whileDrag={{ cursor: "grabbing" }}
            onDragEnd={(_, { offset }) => {
              if (Math.abs(offset.x) > PULL) decide(offset.x > 0 ? "right" : "left");
            }}
            variants={{
              waiting: { scale: 0.96, opacity: 0 },
              here: { scale: 1, opacity: 1, x: 0, rotate: 0 },
              gone: (way: Way) => ({
                x: way === "right" ? 420 : -420,
                rotate: way === "right" ? 8 : -8,
                opacity: 0,
              }),
            }}
            initial="waiting"
            animate="here"
            exit="gone"
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="col-start-1 row-start-1 flex min-h-[480px] cursor-grab touch-pan-y flex-col gap-6 rounded-[22px] bg-card p-7 md:p-10"
          >
            <CompanyMark name={job.company.name} logoUrl={job.company.logoUrl} size={72} />
            <header className="flex flex-col gap-2">
              <p className="text-[17px] text-soft">{nameAndCity(job.company)}</p>
              <h1 className="text-balance text-[34px] font-bold leading-[1.04] tracking-[-0.035em] md:text-[46px]">
                {job.title}
              </h1>
            </header>
            <JobFacts {...factsOf(job)} />
            <RichText html={job.description} className="line-clamp-4 text-lg [&>:not(:first-child)]:hidden" />
            <JobSkills skills={job.jobSkills.map(({ skill }) => skill)} />
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Button size="xl" variant="outline" className="px-3" onClick={() => decide("left")}>
          Skip
        </Button>
        <Button asChild size="xl" variant="secondary" className="px-3">
          <Link href={`/dashboard/jobs/${job.id}`}>Read it all</Link>
        </Button>
        <Button size="xl" className="px-3" onClick={() => decide("right")}>
          Save
        </Button>
      </div>
    </div>
  );
}
