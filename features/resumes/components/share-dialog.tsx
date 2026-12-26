"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { PersonMark } from "@/components/shell/person-mark";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { api } from "@/convex/_generated/api";
import { FoundPerson, useFindPeople, usePeopleByIds } from "@/features/users/api/use-find-people";
import { Resume } from "../resume";

const copyLink = async (path: string) => {
  await navigator.clipboard.writeText(window.location.origin + path);
  toast.success("Link copied");
};

export function ShareDialog({ resume }: { resume: Resume }) {
  const share = useMutation(api.resume.shareResume);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Share</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Share your resume</DialogTitle>
          <DialogDescription>
            Your name, email, phone and address are on it, so share it with care.
          </DialogDescription>
        </DialogHeader>
        <section className="flex flex-col gap-4 border-y border-line py-6">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="published" className="text-base">
              Anybody with the link can read it
            </Label>
            <Switch
              id="published"
              checked={!!resume.isPublished}
              onCheckedChange={(isPublished) => share({ id: resume._id, isPublished })}
            />
          </div>
          {resume.isPublished && (
            <Button
              variant="secondary"
              className="self-start"
              onClick={() => copyLink(`/resume/previews/${resume._id}`)}
            >
              Copy link
            </Button>
          )}
        </section>
        <Editors
          resume={resume}
          onChange={(collaboratorIds) => share({ id: resume._id, collaboratorIds })}
        />
      </DialogContent>
    </Dialog>
  );
}

type EditorsProps = {
  resume: Resume;
  onChange: (ids: string[]) => void;
};

/** The people who may change this resume together with its owner. */
const Editors = ({ resume, onChange }: EditorsProps) => {
  const ids = (resume.collaboratorIds ?? []).filter((id) => id !== resume.createdBy);
  const { data: editors = [] } = usePeopleByIds(ids);
  const [words, setWords] = useState("");
  const { data: found, isFetching } = useFindPeople(words);

  return (
    <section className="flex flex-col gap-4">
      <h3 className="font-semibold">People who can edit it with you</h3>
      {editors.length > 0 && (
        <>
          <PersonRows
            people={editors}
            action="Remove"
            onAct={(id) => onChange(ids.filter((other) => other !== id))}
          />
          <Button
            variant="secondary"
            className="self-start"
            onClick={() => copyLink(`/dashboard/resume/${resume._id}`)}
          >
            Copy link for them
          </Button>
        </>
      )}
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setWords(String(new FormData(event.currentTarget).get("words")).trim());
        }}
      >
        <Input name="words" aria-label="Name or email" placeholder="Name or email" minLength={3} required />
        <Button type="submit" size="lg" variant="outline" disabled={isFetching}>
          Find
        </Button>
      </form>
      {found?.length === 0 && <p className="text-soft">Nobody found.</p>}
      {found && (
        <PersonRows
          people={found.filter((person) => !ids.includes(person.id))}
          action="Add"
          onAct={(id) => onChange([...ids, id])}
        />
      )}
    </section>
  );
};

type PersonRowsProps = {
  people: FoundPerson[];
  action: string;
  onAct: (id: string) => void;
};

const PersonRows = ({ people, action, onAct }: PersonRowsProps) => (
  <ul className="flex flex-col gap-1">
    {people.map(({ id, name, email, image }) => (
      <li key={id} className="flex min-h-14 items-center gap-3">
        <PersonMark name={name} image={image} />
        <span className="flex min-w-0 flex-1 flex-col">
          <strong className="truncate">{name}</strong>
          {email && <span className="truncate text-[15px] text-soft">{email}</span>}
        </span>
        <Button variant="ghost" size="sm" onClick={() => onAct(id)}>
          {action}
        </Button>
      </li>
    ))}
  </ul>
);
