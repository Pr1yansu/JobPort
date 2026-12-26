import { cn } from "@/lib/utils";
import { closesIn } from "@/utils/deadline";
import { Currency, formatMoney } from "@/utils/date-money";
import { Job } from "../job";

export type Facts = {
  salary: number;
  currencyType?: Currency | null;
  place?: string;
  kind?: string;
  deadline: string;
};

export const factsOf = (job: Job): Facts => ({
  salary: job.salary,
  currencyType: job.currencyType,
  place: job.jobLocation.label,
  kind: job.jobType.label,
  deadline: job.deadline,
});

export function JobFacts({
  salary,
  currencyType,
  place,
  kind,
  deadline,
  className,
}: Facts & { className?: string }) {
  const facts = [
    { name: "Pay a month", value: formatMoney(salary, currencyType) },
    { name: "Where", value: place },
    { name: "Kind", value: kind },
    { name: "Closes in", value: deadline && closesIn(deadline) },
  ];

  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-x-5 gap-y-4 border-y border-line py-5 sm:grid-cols-4",
        className
      )}
    >
      {facts.map(({ name, value }) => (
        <div key={name} className="flex flex-col gap-1">
          <dt className="text-sm text-soft">{name}</dt>
          <dd className="text-[17px] font-bold tracking-[-0.01em] md:text-[19px]">
            {value || <span className="text-ink/25">Not set</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
