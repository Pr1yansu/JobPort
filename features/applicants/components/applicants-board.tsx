import { cn } from "@/lib/utils";
import { Applicant, Step, useMoveApplicant } from "../api/use-applicants";
import { ApplicantCard } from "./applicant-card";

const COLUMNS: { name: string; status: Step }[] = [
  { name: "Applied", status: "APPLIED" },
  { name: "Interview", status: "INTERVIEWED" },
  { name: "Offer", status: "OFFERED" },
  { name: "Turned down", status: "REJECTED" },
];

export function ApplicantsBoard({ people }: { people: Applicant[] }) {
  const { mutate: move } = useMoveApplicant();

  return (
    <div className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map(({ name, status }) => {
        const here = people.filter((person) => person.status === status);
        return (
          <section
            key={status}
            aria-label={name}
            className={cn(
              "flex flex-col gap-3 rounded-[18px] px-3.5 py-[18px] sm:min-h-[300px] xl:min-h-[480px]",
              status === "OFFERED" ? "bg-yellow/30" : "bg-ink/[.06]"
            )}
          >
            <h2 className="flex justify-between px-1.5 text-lg font-bold">
              {name}
              <span className="tabular-nums text-soft">{here.length}</span>
            </h2>
            {here.map((person) => (
              <ApplicantCard
                key={person.id}
                person={person}
                onMove={(status) => move({ id: person.id, status })}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
}
