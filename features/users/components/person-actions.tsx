import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConfirm } from "@/hooks/use-confirm";
import { Change, Person, useChangePerson } from "../api/use-people";

type Action = { change: Change; name: string; effect: (name: string) => string };

const ACTIONS: Action[] = [
  {
    change: "makeRecruiter",
    name: "Let them hire",
    effect: (name) => `${name} can then add companies and post jobs.`,
  },
  {
    change: "makeUser",
    name: "Stop them hiring",
    effect: (name) => `${name} can then only look for work. Posted jobs stay.`,
  },
  {
    change: "makeAdmin",
    name: "Make admin",
    effect: (name) => `${name} can then change everything here, people included.`,
  },
  {
    change: "ban",
    name: "Lock out",
    effect: (name) => `${name} can't sign in until you let them back.`,
  },
  { change: "unban", name: "Let back in", effect: (name) => `${name} can sign in again.` },
];

const isPossible = ({ role, isBanned }: Person, change: Change) => {
  if (role === "ADMIN") return false;
  if (isBanned) return change === "unban";
  if (change === "makeRecruiter") return role === "USER";
  if (change === "makeUser") return role === "RECRUITER";
  return change !== "unban";
};

export function PersonActions({ person }: { person: Person }) {
  const { mutate: changePerson, isPending } = useChangePerson();
  const [ConfirmDialog, confirm] = useConfirm("", "", { danger: false });
  const possible = ACTIONS.filter(({ change }) => isPossible(person, change));
  const name = person.name || person.email;

  if (!possible.length) return null;

  const ask = async ({ change, name: action, effect }: Action) => {
    if (await confirm(`${action}?`, effect(name))) changePerson({ id: person.id, change });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={isPending} aria-label={`Change ${name}`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {possible.map((action) => (
            <DropdownMenuItem key={action.change} onSelect={() => ask(action)}>
              {action.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog />
    </>
  );
}
