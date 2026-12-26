"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Resume } from "../resume";
import { Field } from "../section-kinds";
import { useAutoSave } from "../use-auto-save";
import { EntryField } from "./entry-field";
import { SaveNote } from "./save-note";

const FIELDS = [
  { key: "fullName", label: "Name", kind: "text" },
  { key: "title", label: "What you are", kind: "text" },
  { key: "contactEmail", label: "Email", kind: "email" },
  { key: "phone", label: "Phone", kind: "phone" },
  { key: "address", label: "Where you live", kind: "text" },
] satisfies Field[];

export function DetailsForm({ resume }: { resume: Resume }) {
  const update = useMutation(api.resume.updateResume);
  const [values, setValues] = useState({ title: resume.title, ...resume.basicDetails });
  const { saving, saveSoon } = useAutoSave(({ title, ...basicDetails }: typeof values) =>
    update({ id: resume._id, title, basicDetails })
  );

  return (
    <div className="flex flex-col gap-5">
      {FIELDS.map((field) => (
        <EntryField
          key={field.key}
          field={field}
          value={values[field.key as keyof typeof values]}
          onChange={(value) => {
            const next = { ...values, [field.key]: String(value) };
            setValues(next);
            saveSoon(next);
          }}
        />
      ))}
      <SaveNote saving={saving} />
    </div>
  );
}
