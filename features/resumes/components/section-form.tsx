"use client";

import { useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { useMutation } from "convex/react";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { useConfirm } from "@/hooks/use-confirm";
import { Section } from "../resume";
import { Item, SECTION_KINDS } from "../section-kinds";
import { useAutoSave } from "../use-auto-save";
import { EntryField } from "./entry-field";
import { NamesField } from "./names-field";
import { SaveNote } from "./save-note";

type SectionFormProps = {
  section: Section;
  onBack: () => void;
};

export function SectionForm({ section, onBack }: SectionFormProps) {
  const update = useMutation(api.resumeSections.updateSection);
  const remove = useMutation(api.resumeSections.removeSection);
  const kind = SECTION_KINDS[section.type] ?? SECTION_KINDS.custom;

  const [title, setTitle] = useState(section.content.title);
  const [items, setItems] = useState<Item[]>(
    section.content.items.length || kind.namesOnly ? section.content.items : [{}]
  );
  const { saving, saveSoon } = useAutoSave((content: { title: string; items: Item[] }) =>
    update({ id: section._id, content })
  );
  const [ConfirmDialog, confirm] = useConfirm(
    `Remove ${title}?`,
    "This section and everything in it leaves your resume for good.",
    { yes: "Remove" }
  );

  const changeItems = (next: Item[]) => {
    setItems(next);
    saveSoon({ title, items: next });
  };

  const changeItem = (at: number, change: Item) =>
    changeItems(items.map((item, index) => (index === at ? { ...item, ...change } : item)));

  return (
    <div className="flex flex-col gap-6">
      <div className="-ml-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft /> All sections
        </Button>
        <SaveNote saving={saving} />
      </div>
      <EntryField
        field={{ key: "heading", label: "Heading", kind: "text" }}
        value={title}
        onChange={(value) => {
          setTitle(String(value));
          saveSoon({ title: String(value), items });
        }}
      />
      {kind.namesOnly ? (
        <NamesField field={kind.fields[0]} items={items} onChange={changeItems} />
      ) : (
        <>
          <ol className="flex flex-col divide-y divide-line border-y border-line">
            {items.map((item, at) => (
              <li key={at} className="grid grid-cols-2 gap-x-3 gap-y-4 py-6">
                {kind.fields.map((field) => (
                  <div
                    key={field.key}
                    className={
                      field.kind === "date" || field.kind === "fluency" ? "" : "col-span-2"
                    }
                  >
                    <EntryField
                      field={field}
                      value={item[field.key]}
                      onChange={(value) => changeItem(at, { [field.key]: value })}
                    />
                  </div>
                ))}
                {items.length > 1 && (
                  <Button
                    variant="ghost-destructive"
                    size="sm"
                    className="col-span-2 -ml-3 justify-self-start"
                    onClick={() => changeItems(items.filter((_, index) => index !== at))}
                  >
                    Remove this {kind.one}
                  </Button>
                )}
              </li>
            ))}
          </ol>
          <Button
            variant="secondary"
            className="self-start"
            onClick={() => changeItems([...items, {}])}
          >
            <Plus /> Add another {kind.one}
          </Button>
        </>
      )}
      <Button
        variant="ghost-destructive"
        size="sm"
        className="-ml-3 self-start"
        onClick={async () => {
          if (!(await confirm())) return;
          onBack();
          await remove({ id: section._id });
        }}
      >
        Remove this section
      </Button>
      <ConfirmDialog />
    </div>
  );
}
