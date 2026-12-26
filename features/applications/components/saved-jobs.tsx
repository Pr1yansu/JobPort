import Link from "next/link";
import { CompanyMark } from "@/components/flags/company-mark";
import { Badge } from "@/components/ui/badge";
import { Job } from "@/features/jobs/job";
import { closesSoon, leftText } from "@/utils/deadline";

export function SavedJobs({ jobs }: { jobs: Job[] }) {
  return (
    <aside className="flex flex-col gap-3.5">
      <h2 className="text-[21px] font-bold tracking-[-0.02em]">Saved, not sent yet</h2>
      {jobs.length ? (
        <ul className="flex flex-col gap-1.5">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link
                href={`/dashboard/jobs/${job.id}`}
                className="press flex min-h-16 items-center gap-3.5 rounded-xl"
              >
                <CompanyMark name={job.company.name} logoUrl={job.company.logoUrl} size={40} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <strong className="truncate">{job.title}</strong>
                  <span className="truncate text-sm text-soft">{job.company.name}</span>
                </span>
                <Badge variant={closesSoon(job.deadline) ? "soon" : "plain"}>
                  {leftText(job.deadline)}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="max-w-[34ch] text-soft">
          Jobs you save wait here, with the days they have left.
        </p>
      )}
    </aside>
  );
}
