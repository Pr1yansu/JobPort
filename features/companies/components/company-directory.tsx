"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { CompanyMark } from "@/components/flags/company-mark";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { inWords, upperFirst } from "@/utils/count";
import { cityOf } from "@/utils/place";
import { ListedCompany, useCompanies } from "../api/use-company";
import { FollowButton } from "./follow-button";

const GRID = "grid grid-cols-2 gap-x-5 gap-y-10 md:gap-x-8 md:gap-y-12 lg:grid-cols-3 xl:grid-cols-4";

/** Every company under its flag. People who hire see their own, everybody else sees all. */
export function CompanyDirectory() {
  const { data: session } = useSession();
  const { data, isPending } = useCompanies();

  if (isPending || !session) {
    return (
      <div className="flex flex-col gap-10" aria-busy="true">
        <Skeleton className="h-14 w-full max-w-lg" />
        <div className={GRID}>
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      </div>
    );
  }

  const { role } = session.user;
  const hires = role === "RECRUITER" || role === "ADMIN";
  const all = data?.companies ?? [];
  const companies = role === "RECRUITER" ? all.filter((company) => company.canEdit) : all;
  const hiring = all.filter((company) => company.openJobs > 0).length;

  const title =
    role === "RECRUITER"
      ? "Your companies"
      : `${upperFirst(inWords(hiring, "company is", "companies are"))} hiring`;

  return (
    <div className="flex flex-col gap-9 md:gap-11">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="max-w-[18ch] text-balance text-4xl font-bold leading-[1.02] tracking-[-0.04em] md:text-[52px]">
          {title}
        </h1>
        {hires && (
          <Button asChild>
            <Link href="/dashboard/company/new">Add a company</Link>
          </Button>
        )}
      </div>
      {companies.length ? (
        <ul className={GRID}>
          {companies.map((company) => (
            <CompanyTile key={company.id} company={company} follows={!hires} />
          ))}
        </ul>
      ) : (
        <p className="max-w-[44ch] text-lg text-soft">
          Add the company you hire for. Its flag then flies on every job you post.
        </p>
      )}
    </div>
  );
}

const CompanyTile = ({ company, follows }: { company: ListedCompany; follows: boolean }) => {
  const city = cityOf(company.address);

  return (
    <li className="group flex flex-col gap-5">
      <Link href={`/dashboard/company/${company.id}`} className="flex flex-col gap-5">
        <span className="flex h-28 border-b border-line">
          <span aria-hidden="true" className="w-[3px] rounded-t-full bg-ink" />
          <span className="mt-2 origin-left group-hover:animate-wave">
            <CompanyMark name={company.name} logoUrl={company.logoUrl} size={72} />
          </span>
        </span>
        <span className="flex flex-col gap-1">
          <strong className="text-[21px] leading-tight tracking-[-0.02em] group-hover:text-blue">
            {company.name}
          </strong>
          {city && <span className="text-[15px] text-soft">{city}</span>}
          <span className="mt-1 text-[15px] font-semibold">
            {company.openJobs
              ? upperFirst(inWords(company.openJobs, "open job"))
              : "No open job today"}
          </span>
        </span>
      </Link>
      {follows && <FollowButton company={company} size="sm" className="self-start" />}
    </li>
  );
};
