"use client";

import { useState } from "react";
import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { DetailsForm } from "./details-form";
import { LookForm } from "./look-form";
import { ResumeSheet } from "./resume-sheet";
import { SectionList } from "./section-list";
import { ShareDialog } from "./share-dialog";

const TABS = [
  { id: "details", name: "Details", Form: DetailsForm },
  { id: "sections", name: "Sections", Form: SectionList },
  { id: "look", name: "Look", Form: LookForm },
];

/** On a phone the resume itself is one more tab. On a big screen it always stands beside. */
const SHEET = "sheet";

export function ResumeEditor({ id }: { id: string }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const resume = useQuery(api.resume.getResume, isAuthenticated ? { id } : "skip");
  const [tab, setTab] = useState("details");

  if (isLoading || resume === undefined) {
    return (
      <div className="grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]" aria-busy="true">
        <Skeleton className="h-[560px] rounded-[22px]" />
        <Skeleton className="hidden h-[80vh] rounded-[22px] lg:block" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="flex flex-col items-start gap-5 py-8">
        <h1 className="text-4xl font-bold tracking-[-0.035em]">You can't open this resume</h1>
        <p className="max-w-[44ch] text-lg text-soft">
          It is gone, or its owner hasn't shared it with you.
        </p>
        <Button asChild>
          <Link href="/dashboard/resume">See your resumes</Link>
        </Button>
      </div>
    );
  }

  const { Form } = TABS.find(({ id }) => id === tab) ?? TABS[0];

  // The browser names the file after the page.
  const download = () => {
    const pageTitle = document.title;
    document.title = `${resume.basicDetails.fullName}, resume`;
    window.print();
    document.title = pageTitle;
  };

  return (
    <div className="flex flex-col gap-7 print:block">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-balance text-4xl font-bold leading-[1.02] tracking-[-0.04em]">
          {resume.title || "Your resume"}
        </h1>
        <div className="flex gap-2">
          {resume.mine && <ShareDialog resume={resume} />}
          <Button onClick={download}>Download PDF</Button>
        </div>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-12 print:block">
        <div className="no-print flex flex-col gap-7 lg:sticky lg:top-28">
          <div role="group" aria-label="Part of the resume" className="flex rounded-xl bg-ink/5 p-1">
            {[...TABS, { id: SHEET, name: "Resume" }].map(({ id, name }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  "min-h-10 flex-1 rounded-[9px] text-[15px] font-semibold transition-colors",
                  tab === id ? "bg-card text-ink" : "text-soft hover:text-ink",
                  id === SHEET && "lg:hidden"
                )}
              >
                {name}
              </button>
            ))}
          </div>
          <div className={cn(tab === SHEET && "hidden lg:block")}>
            <Form resume={resume} />
          </div>
        </div>
        <div
          className={cn(
            "overflow-hidden rounded-[22px] bg-white print:block print:rounded-none",
            tab !== SHEET && "hidden lg:block"
          )}
        >
          <ResumeSheet resume={resume} />
        </div>
      </div>
    </div>
  );
}
