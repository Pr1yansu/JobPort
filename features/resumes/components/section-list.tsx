"use client";

import { useState } from "react";
import { ArrowUp, ChevronRight } from "lucide-react";
import { useMutation } from "convex/react";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { inWords, upperFirst } from "@/utils/count";
import { Resume } from "../resume";
import { isEmptyItem, SECTION_KINDS } from "../section-kinds";
import { SectionForm } from "./section-form";

export function SectionList({ resume }: { resume: Resume }) {
  const add = useMutation(api.resumeSections.addSection);
  const moveUp = useMutation(api.resumeSections.moveSectionUp);
  const [openId, setOpenId] = useState<string>();

  const open = resume.sections.find((section) => section._id === openId);
  if (open) {
    return <SectionForm key={open._id} section={open} onBack={() => setOpenId(undefined)} />;
  }

  const used = new Set(resume.sections.map((section) => section.type));
  const left = Object.entries(SECTION_KINDS).filter(
    ([type]) => type === "custom" || !used.has(type)
  );

  return (
    <div className="flex flex-col gap-7">
      {resume.sections.length > 0 && (
        <ol className="divide-y divide-line border-y border-line">
          {resume.sections.map(({ _id, type, content }, at) => {
            const { one } = SECTION_KINDS[type] ?? SECTION_KINDS.custom;
            const filled = content.items.filter((item) => !isEmptyItem(item)).length;

            return (
              <li key={_id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setOpenId(_id)}
                  className="group flex min-h-16 min-w-0 flex-1 items-center justify-between gap-3 text-left"
                >
                  <span className="flex min-w-0 flex-col">
                    <strong className="truncate text-[17px] group-hover:text-blue">
                      {content.title}
                    </strong>
                    <span className="text-[15px] text-soft">
                      {filled ? upperFirst(inWords(filled, one, pluralOf(one))) : "Still empty"}
                    </span>
                  </span>
                  <ChevronRight className="size-5 flex-none text-soft" />
                </button>
                {at > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${content.title} up`}
                    onClick={() => moveUp({ id: _id })}
                  >
                    <ArrowUp />
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <section className="flex flex-col gap-3">
        <h3 className="text-[15px] font-semibold">Add a section</h3>
        <div className="flex flex-wrap gap-2">
          {left.map(([type, { title }]) => (
            <Button
              key={type}
              variant="secondary"
              onClick={async () =>
                setOpenId(await add({ resumeId: resume._id, type, content: { title, items: [] } }))
              }
            >
              {title}
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}

const pluralOf = (word: string) =>
  word.endsWith("y") ? `${word.slice(0, -1)}ies` : `${word}s`;
