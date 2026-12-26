import { PersonMark } from "@/components/shell/person-mark";
import { Button } from "@/components/ui/button";
import { whenText } from "@/utils/date-money";
import { Applicant, Step } from "../api/use-applicants";

type ApplicantCardProps = {
  person: Applicant;
  onMove: (status: Step) => void;
};

/** What a hirer can do next with somebody, depending on where they stand. */
const NEXT: Partial<Record<Step, { name: string; status: Step }>> = {
  APPLIED: { name: "Invite", status: "INTERVIEWED" },
  INTERVIEWED: { name: "Make an offer", status: "OFFERED" },
};

export function ApplicantCard({ person, onMove }: ApplicantCardProps) {
  const next = NEXT[person.status];
  const name = person.name || person.email || "Somebody";

  return (
    <article className="flex animate-land flex-col gap-3.5 rounded-[14px] bg-card p-4">
      <div className="flex items-center gap-3">
        <PersonMark name={name} image={person.image} size={40} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <strong className="truncate text-[17px]">{name}</strong>
          <span className="text-sm text-soft">Applied {whenText(person.appliedDate)}</span>
        </div>
      </div>
      {person.email && (
        <a
          href={`mailto:${person.email}`}
          className="truncate text-sm text-soft underline underline-offset-4 hover:text-ink"
        >
          {person.email}
        </a>
      )}
      <div className="flex flex-wrap gap-1.5">
        {next && (
          <Button
            size="sm"
            className="h-11"
            aria-label={`${next.name}: ${name}`}
            onClick={() => onMove(next.status)}
          >
            {next.name}
          </Button>
        )}
        {next && (
          <Button size="sm" variant="ghost" className="h-11" onClick={() => onMove("REJECTED")}>
            Turn down
          </Button>
        )}
        {person.status === "REJECTED" && (
          <Button
            size="sm"
            variant="ghost"
            className="-ml-3.5 h-11"
            onClick={() => onMove("APPLIED")}
          >
            Bring back
          </Button>
        )}
      </div>
    </article>
  );
}
