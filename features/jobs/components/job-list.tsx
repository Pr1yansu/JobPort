import { daysLeft } from "@/utils/deadline";
import { Job } from "../job";
import { JobRow } from "./job-row";

type JobListProps = {
  jobs: Job[];
  pickedId?: string;
  appliedIds: Set<string | undefined>;
  savedIds: Set<string>;
  onPick: (event: React.MouseEvent, job: Job) => void;
};

/** Jobs by the day they close, this week's first. */
export function JobList({ jobs, pickedId, appliedIds, savedIds, onPick }: JobListProps) {
  const groups = [
    { name: "Closing this week", jobs: jobs.filter((job) => daysLeft(job.deadline) <= 7) },
    { name: "Later", jobs: jobs.filter((job) => daysLeft(job.deadline) > 7) },
  ];

  return (
    <div className="flex flex-col gap-6">
      {groups
        .filter((group) => group.jobs.length > 0)
        .map((group) => (
          <section key={group.name} className="flex flex-col gap-1">
            <h2 className="mb-1 text-[15px] font-semibold text-soft md:px-[18px]">{group.name}</h2>
            {group.jobs.map((job) => (
              <JobRow
                key={job.id}
                job={job}
                picked={job.id === pickedId}
                applied={appliedIds.has(job.id)}
                saved={savedIds.has(job.id)}
                onPick={onPick}
              />
            ))}
          </section>
        ))}
    </div>
  );
}
