"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Step,
  useApplicationFor,
  useApply,
  useTakeBack,
} from "@/features/applications/api/use-applications";
import { useBookmark } from "@/hooks/use-bookmark";
import { cn } from "@/lib/utils";
import { Job } from "../job";

const ANSWERS: Record<Step, string> = {
  APPLIED: "Your application is on its way.",
  INTERVIEWED: "They want to meet you.",
  OFFERED: "They made you an offer.",
  REJECTED: "They went with somebody else.",
};

/** Apply and save, or what became of the application. */
export function ApplyBar({ job, className }: { job: Job; className?: string }) {
  const { data: session } = useSession();
  const application = useApplicationFor(job.id);
  const { mutate: apply } = useApply();
  const { mutate: takeBack } = useTakeBack();
  const { bookmarks, addBookmark, removeBookmark } = useBookmark();
  const saved = bookmarks.some(({ id }) => id === job.id);

  if (session?.user.id === job.postedBy) {
    return (
      <div className={cn("flex min-h-14 flex-wrap items-center gap-x-5 gap-y-2", className)}>
        <strong className="text-xl">You posted this job.</strong>
        <Button asChild variant="link" className="px-0">
          <Link href={`/dashboard/applicants?job=${job.id}`}>See who applied</Link>
        </Button>
      </div>
    );
  }

  if (application) {
    const step = application.status ?? "APPLIED";
    return (
      <div
        role="status"
        className={cn("flex min-h-14 animate-land flex-wrap items-center gap-x-5 gap-y-1", className)}
      >
        <strong className="text-xl">{ANSWERS[step]}</strong>
        <Button asChild variant="link" className="px-0">
          <Link href="/dashboard/applications">See its steps</Link>
        </Button>
        {step === "APPLIED" && (
          <Button variant="ghost" className="px-3" onClick={() => takeBack(job)}>
            Take it back
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex gap-3", className)}>
      <Button size="xl" className="flex-1 sm:flex-none" onClick={() => apply(job)}>
        Apply now
      </Button>
      <Button
        size="xl"
        variant="outline"
        aria-pressed={saved}
        onClick={() => (saved ? removeBookmark(job.id) : addBookmark({ id: job.id }))}
        className={cn("px-6", saved && "bg-yellow hover:bg-yellow/80")}
      >
        {saved ? "Saved" : "Save"}
      </Button>
    </div>
  );
}
