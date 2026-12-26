import Link from "next/link";
import { Bookmark } from "lucide-react";
import { CompanyMark } from "@/components/flags/company-mark";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { closesSoon, leftText } from "@/utils/deadline";
import { formatMoney } from "@/utils/date-money";
import { nameAndCity } from "@/utils/place";
import { Job } from "../job";

type JobRowProps = {
  job: Job;
  picked: boolean;
  applied: boolean;
  saved: boolean;
  onPick: (event: React.MouseEvent, job: Job) => void;
};

export function JobRow({ job, picked, applied, saved, onPick }: JobRowProps) {
  const soon = closesSoon(job.deadline) && !applied;

  return (
    <Link
      href={`/dashboard/jobs/${job.id}`}
      onClick={(event) => onPick(event, job)}
      aria-current={picked ? "true" : undefined}
      className={cn(
        "press flex min-h-[76px] items-center gap-3.5 py-3 md:gap-[18px] md:rounded-2xl md:px-[18px] md:hover:bg-card/70",
        picked && "lg:bg-card lg:shadow-[inset_0_0_0_2px_hsl(var(--blue))] lg:hover:bg-card"
      )}
    >
      <CompanyMark name={job.company.name} logoUrl={job.company.logoUrl} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base font-bold leading-snug tracking-[-0.01em] md:text-lg">
          {job.title}
        </span>
        <span className="truncate text-sm text-soft md:text-[15px]">{nameAndCity(job.company)}</span>
      </span>
      <span className="flex flex-none flex-col items-end gap-1">
        <span className="flex items-center gap-1.5 text-[15px] font-semibold md:text-base">
          {saved && <Bookmark aria-label="Saved" className="size-4 fill-yellow stroke-ink" />}
          {formatMoney(job.salary, job.currencyType)}
        </span>
        <Badge variant={soon ? "soon" : "plain"}>
          {applied ? "Applied" : leftText(job.deadline)}
        </Badge>
      </span>
    </Link>
  );
}
