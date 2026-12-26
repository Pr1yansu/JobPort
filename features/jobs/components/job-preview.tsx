import { CompanyMark } from "@/components/flags/company-mark";
import { RichText } from "@/components/rich-text";
import { cn } from "@/lib/utils";
import { cityOf } from "@/utils/place";
import { Facts, JobFacts } from "./job-facts";
import { JobSkills } from "./job-skills";

type JobPreviewProps = {
  title: string;
  company?: { name: string; address: string | null; logoUrl: string | null };
  description: string;
  skills: { id: string; label: string }[];
  facts: Facts;
  className?: string;
};

/** The job as people will read it, while it is being written. */
export function JobPreview({
  title,
  company,
  description,
  skills,
  facts,
  className,
}: JobPreviewProps) {
  const city = cityOf(company?.address);

  return (
    <article
      aria-label="How people will see it"
      className={cn("flex-col gap-6 rounded-[22px] bg-card p-9", className)}
    >
      <div className="flex items-start justify-between gap-6">
        <header className="flex min-w-0 flex-col gap-2.5">
          <p className="text-[17px] text-soft">
            {company?.name ?? "Your company"}
            {city && ` in ${city}`}
          </p>
          <h2
            className={cn(
              "text-balance break-words text-[36px] font-bold leading-[1.04] tracking-[-0.035em]",
              !title && "text-ink/25"
            )}
          >
            {title || "The job's title"}
          </h2>
        </header>
        <CompanyMark name={company?.name ?? "P"} logoUrl={company?.logoUrl} size={72} />
      </div>
      <JobFacts {...facts} className="sm:grid-cols-2 xl:grid-cols-4" />
      {description && (
        <RichText html={description} className="max-h-72 overflow-y-auto text-lg leading-[1.55]" />
      )}
      <JobSkills skills={skills} />
    </article>
  );
}
