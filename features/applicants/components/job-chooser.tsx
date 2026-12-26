import { ChevronDown } from "lucide-react";
import { CompanyMark } from "@/components/flags/company-mark";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PostedJob } from "@/features/jobs/job";
import { inWords } from "@/utils/count";

type JobChooserProps = {
  jobs: PostedJob[];
  onPick: (id: string) => void;
};

export function JobChooser({ jobs, onPick }: JobChooserProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-12 self-start md:self-auto">
          Choose another job
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[60vh] w-80 overflow-y-auto">
        {jobs.map((job) => (
          <DropdownMenuItem key={job.id} onSelect={() => onPick(job.id)} className="gap-3">
            <CompanyMark name={job.company.name} logoUrl={job.company.logoUrl} size={32} />
            <span className="flex min-w-0 flex-col">
              <strong className="truncate">{job.title}</strong>
              <span className="text-sm text-soft">
                {inWords(job.applicants.length, "person", "people")} applied
              </span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
