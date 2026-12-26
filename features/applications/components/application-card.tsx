import Link from "next/link";
import { CompanyMark } from "@/components/flags/company-mark";
import { cn } from "@/lib/utils";
import { whenText } from "@/utils/date-money";
import { nameAndCity } from "@/utils/place";
import { Application, Step } from "../api/use-applications";

const STEPS: { name: string; status: Step }[] = [
  { name: "Applied", status: "APPLIED" },
  { name: "Interview", status: "INTERVIEWED" },
  { name: "Offer", status: "OFFERED" },
];

const NEWS: Record<Step, (sent: string) => string> = {
  APPLIED: (sent) => `Sent ${sent}`,
  INTERVIEWED: () => "They want to meet you",
  OFFERED: () => "They made you an offer",
  REJECTED: () => "They went with somebody else",
};

/** An application on its way, with the company's flag at the step it has reached. */
export function ApplicationCard({ application }: { application: Application }) {
  const { job, status, appliedDate } = application;
  if (!job) return null;

  const step = status ?? "APPLIED";
  const at = STEPS.findIndex(({ status }) => status === step);

  return (
    <article className="flex flex-col gap-6 rounded-[18px] bg-card p-6 md:flex-row md:items-center md:gap-10 md:px-[30px]">
      <div className="flex flex-col gap-1 md:w-60 md:flex-none">
        <h2 className="text-[21px] font-bold leading-tight tracking-[-0.02em]">
          <Link href={`/dashboard/jobs/${job.id}`} className="hover:text-blue">
            {job.title}
          </Link>
        </h2>
        <p className="text-[15px] text-soft">{nameAndCity(job.company)}</p>
        <p className="mt-2 text-[15px] font-semibold">{NEWS[step](whenText(appliedDate))}</p>
      </div>
      {step === "REJECTED" ? (
        <p className="flex-1 text-[15px] text-soft">This one is closed.</p>
      ) : (
        <ol aria-label="Steps" className="grid flex-1 grid-cols-[1fr_1fr_auto] pt-11">
          {STEPS.map(({ name }, i) => (
            <li
              key={name}
              aria-current={i === at ? "step" : undefined}
              className="relative flex flex-col gap-2.5"
            >
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute left-0 top-[13px] h-1 w-full bg-line">
                  <span
                    className="block h-full bg-blue transition-[width] duration-700 ease-hoist"
                    style={{ width: i < at ? "100%" : 0 }}
                  />
                </span>
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "relative size-[30px] rounded-full border-4",
                  i <= at ? "border-blue bg-blue" : "border-line bg-card"
                )}
              />
              {i === at && (
                <span aria-hidden="true" className="absolute -top-11 left-[13px] flex h-[46px]">
                  <span className="w-[3px] bg-ink" />
                  <span className="origin-left animate-wave self-start">
                    <CompanyMark name={job.company.name} logoUrl={job.company.logoUrl} size={34} />
                  </span>
                </span>
              )}
              <span
                className={cn(
                  "text-[15px]",
                  i === at ? "font-bold" : "font-medium",
                  i > at && "text-soft"
                )}
              >
                {name}
              </span>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
