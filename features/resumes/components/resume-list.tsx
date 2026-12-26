"use client";

import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { FunctionReturnType } from "convex/server";
import { PageTitle } from "@/components/page-title";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { useConfirm } from "@/hooks/use-confirm";
import { whenText } from "@/utils/date-money";
import { NewResume } from "./new-resume";

type OwnResume = FunctionReturnType<typeof api.resume.getMyResumes>[number];

const GRID = "grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4";

export function ResumeList() {
  const { isAuthenticated } = useConvexAuth();
  const resumes = useQuery(api.resume.getMyResumes, isAuthenticated ? {} : "skip");

  return (
    <div className="flex flex-col gap-9">
      <div className="flex flex-col gap-3">
        <PageTitle>Your resumes</PageTitle>
        <p className="text-lg text-soft">
          Write one here, then print it or send its link. It saves while you type.
        </p>
      </div>
      {!resumes ? (
        <div className={GRID} aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="aspect-[1/1.3] rounded-xl" />
          ))}
        </div>
      ) : (
        <ul className={GRID}>
          <li>
            <NewResume />
          </li>
          {resumes.map((resume) => (
            <ResumeTile key={resume._id} resume={resume} />
          ))}
        </ul>
      )}
    </div>
  );
}

const ResumeTile = ({ resume }: { resume: OwnResume }) => {
  const remove = useMutation(api.resume.deleteResume);
  const { _id, title, basicDetails, theme, updatedAt, isPublished } = resume;
  const name = title || "Resume without a title";

  const [ConfirmDialog, confirm] = useConfirm(
    `Delete ${name}?`,
    "The resume and its link are gone for good. This can't be undone.",
    { yes: "Delete" }
  );

  return (
    <li className="group flex flex-col gap-3">
      <Link href={`/dashboard/resume/${_id}`} className="flex flex-col gap-3">
        <span
          aria-hidden="true"
          style={{ fontFamily: `"${theme.fontFamily ?? "Arial"}", Arial, sans-serif` }}
          className="flex aspect-[1/1.3] flex-col gap-2 overflow-hidden rounded-xl bg-card p-5 transition-transform duration-300 ease-hoist group-hover:-translate-y-1 md:p-7"
        >
          <span
            style={{ color: theme.primaryColor }}
            className="break-words text-xl font-bold leading-tight md:text-2xl"
          >
            {basicDetails.fullName}
          </span>
          <span className="text-sm">{title}</span>
          <span style={{ backgroundColor: theme.primaryColor }} className="mt-1 h-0.5 w-full" />
        </span>
        <span className="flex flex-col">
          <strong className="text-[17px] leading-snug group-hover:text-blue">{name}</strong>
          <span className="text-[15px] text-soft">
            Edited {whenText(new Date(updatedAt))}
            {isPublished && ", public"}
          </span>
        </span>
      </Link>
      <Button
        variant="ghost-destructive"
        size="sm"
        className="-ml-3 self-start"
        aria-label={`Delete ${name}`}
        onClick={async () => {
          if (await confirm()) await remove({ id: _id });
        }}
      >
        Delete
      </Button>
      <ConfirmDialog />
    </li>
  );
};
