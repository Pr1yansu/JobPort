"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CompanyMark } from "@/components/flags/company-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetJob } from "@/features/jobs/api/use-job";
import { useConfirm } from "@/hooks/use-confirm";
import { inWords, upperFirst } from "@/utils/count";
import { closesSoon, leftText } from "@/utils/deadline";
import { formatMoney } from "@/utils/date-money";
import { Company, useCompany, useDeleteCompany } from "../api/use-company";
import { FollowButton } from "./follow-button";

export function CompanyPage({ id }: { id: string }) {
  const { data, isPending } = useCompany(id);

  if (isPending) return <Skeleton className="h-[60vh] rounded-[22px]" />;

  if (!data?.company) {
    return (
      <div className="flex flex-col items-start gap-5 py-8">
        <h1 className="text-4xl font-bold tracking-[-0.035em]">This company is gone</h1>
        <Button asChild>
          <Link href="/dashboard/company">See all companies</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
      <About company={data.company} />
      <OpenJobs companyId={id} />
    </div>
  );
}

const About = ({ company }: { company: Company }) => {
  const { name, description, website, email, phone, address, followers } = company;

  const contact = [
    { name: "Website", text: website?.replace(/^https?:\/\//, ""), href: website },
    { name: "Email", text: email, href: `mailto:${email}` },
    { name: "Phone", text: phone, href: `tel:${phone}` },
    { name: "Address", text: address },
  ].filter(({ text }) => text);

  return (
    <section className="flex flex-col items-start gap-6">
      <CompanyMark name={name} logoUrl={company.logoUrl} size={112} />
      <div className="flex flex-col gap-2">
        <h1 className="text-balance text-[42px] font-bold leading-none tracking-[-0.04em] md:text-6xl">
          {name}
        </h1>
        <p className="text-[17px] text-soft">
          {followers
            ? `${upperFirst(inWords(followers, "person follows", "people follow"))} this company`
            : "Nobody follows this company yet"}
        </p>
      </div>
      {company.canEdit ? <EditButtons company={company} /> : <FollowButton company={company} />}
      {description && <p className="max-w-[52ch] text-lg leading-[1.55]">{description}</p>}
      {contact.length > 0 && (
        <dl className="grid w-full max-w-md grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-3 border-t border-line pt-5">
          {contact.map(({ name, text, href }) => (
            <div key={name} className="contents">
              <dt className="text-soft">{name}</dt>
              <dd className="break-words font-semibold">
                {href ? (
                  <a
                    href={href}
                    rel="noopener noreferrer"
                    target={name === "Website" ? "_blank" : undefined}
                    className="underline underline-offset-4 hover:text-blue"
                  >
                    {text}
                  </a>
                ) : (
                  text
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
};

const EditButtons = ({ company }: { company: Company }) => {
  const router = useRouter();
  const { mutate: remove, isPending } = useDeleteCompany();
  const [ConfirmDialog, confirm] = useConfirm(
    `Delete ${company.name}?`,
    "Its jobs and everybody who applied for them go with it. This can't be undone.",
    { yes: "Delete" }
  );

  const askAndRemove = async () => {
    if (!(await confirm())) return;
    remove(company.id, { onSuccess: () => router.push("/dashboard/company") });
  };

  return (
    <div className="flex gap-2">
      <Button asChild>
        <Link href={`/dashboard/company/${company.id}/edit`}>Edit</Link>
      </Button>
      <Button variant="ghost-destructive" disabled={isPending} onClick={askAndRemove}>
        Delete
      </Button>
      <ConfirmDialog />
    </div>
  );
};

const OpenJobs = ({ companyId }: { companyId: string }) => {
  const { data, isPending } = useGetJob();
  const jobs = data?.jobs.filter((job) => job.companyId === companyId) ?? [];

  if (isPending) return <Skeleton className="h-64 rounded-[22px]" />;

  return (
    <section className="flex flex-col gap-2 self-start rounded-[22px] bg-card p-6 md:p-9">
      <h2 className="text-[28px] font-bold tracking-[-0.025em]">
        {jobs.length ? upperFirst(inWords(jobs.length, "open job")) : "No open job today"}
      </h2>
      <ul className="divide-y divide-line">
        {jobs.map((job) => (
          <li key={job.id}>
            <Link
              href={`/dashboard/jobs/${job.id}`}
              className="group flex min-h-20 items-center justify-between gap-4 py-3"
            >
              <span className="flex flex-col gap-0.5">
                <strong className="text-lg leading-snug group-hover:text-blue">{job.title}</strong>
                <span className="text-[15px] text-soft">
                  {job.jobLocation.label}, {job.jobType.label}
                </span>
              </span>
              <span className="flex flex-none flex-col items-end gap-1">
                <span className="font-semibold">{formatMoney(job.salary, job.currencyType)}</span>
                <Badge variant={closesSoon(job.deadline) ? "soon" : "plain"}>
                  {leftText(job.deadline)}
                </Badge>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
