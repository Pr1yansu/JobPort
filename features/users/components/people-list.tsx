"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { PageTitle } from "@/components/page-title";
import { PersonMark } from "@/components/shell/person-mark";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { inWords, upperFirst } from "@/utils/count";
import { Person, usePeople } from "../api/use-people";
import { PersonActions } from "./person-actions";

const GROUPS = [
  { name: "Everybody", fits: () => true },
  { name: "Look for work", fits: ({ role }: Person) => role === "USER" },
  { name: "Hire", fits: ({ role }: Person) => role === "RECRUITER" },
  { name: "Want to hire", fits: ({ wantsToHire }: Person) => wantsToHire },
  { name: "Locked out", fits: ({ isBanned }: Person) => !!isBanned },
];

const ROLES = { USER: "Looks for work", RECRUITER: "Hires", ADMIN: "Admin" };

export function PeopleList() {
  const { data: people, isPending, error } = usePeople();
  const [group, setGroup] = useState(GROUPS[0]);
  const [words, setWords] = useState("");

  if (isPending) return <Skeleton className="h-[70vh] rounded-[22px]" />;
  if (error) return <p className="text-lg">{error.message}</p>;

  const shown = people.filter(
    (person) =>
      group.fits(person) &&
      `${person.name} ${person.email}`.toLowerCase().includes(words.trim().toLowerCase())
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
      <div className="flex flex-col gap-6 lg:sticky lg:top-28">
        <PageTitle>{upperFirst(inWords(people.length, "person", "people"))}</PageTitle>
        <label className="flex min-h-11 items-center gap-2.5 rounded-[10px] border border-line bg-card px-3.5 focus-within:border-ink">
          <Search className="size-[18px] flex-none text-soft" />
          <input
            type="search"
            aria-label="Search people"
            placeholder="Name or email"
            value={words}
            onChange={(event) => setWords(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-soft/80 focus-visible:outline-none"
          />
        </label>
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {GROUPS.map((choice) => (
            <li key={choice.name}>
              <button
                type="button"
                aria-pressed={choice === group}
                onClick={() => setGroup(choice)}
                className={cn(
                  "press flex min-h-11 w-full items-center justify-between gap-3 rounded-[10px] px-3.5 text-left",
                  choice === group ? "bg-ink font-semibold text-white" : "hover:bg-ink/5"
                )}
              >
                {choice.name}
                <span className="tabular-nums opacity-70">{people.filter(choice.fits).length}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {shown.length ? (
        <ul className="divide-y divide-line rounded-[22px] bg-card px-5 md:px-8">
          {shown.map((person) => (
            <li
              key={person.id}
              className="grid min-h-[76px] grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-x-4 gap-y-1.5 py-3 sm:grid-cols-[44px_minmax(0,1fr)_auto_44px]"
            >
              <PersonMark name={person.name || person.email} image={person.image} size={44} />
              <span className="flex min-w-0 flex-col gap-0.5">
                <strong className="truncate text-[17px]">{person.name}</strong>
                <span className="truncate text-[15px] text-soft">{person.email}</span>
              </span>
              <span className="col-start-2 row-start-2 flex items-center gap-3 text-[15px] sm:col-start-3 sm:row-start-1">
                {person.wantsToHire && <Badge variant="soon">Wants to hire</Badge>}
                {person.isBanned ? (
                  <Badge variant="danger">Locked out</Badge>
                ) : (
                  <span className="font-medium">{ROLES[person.role ?? "USER"]}</span>
                )}
              </span>
              <span className="col-start-3 row-start-1 sm:col-start-4">
                <PersonActions person={person} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-3 text-lg text-soft">Nobody here.</p>
      )}
    </div>
  );
}
