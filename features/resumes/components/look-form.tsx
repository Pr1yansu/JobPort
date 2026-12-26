"use client";

import { useMutation } from "convex/react";
import { Choices } from "@/components/choices";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { COLOURS, FONTS, LAYOUTS, NORMAL_SIZE, TEXT_SIZES } from "../look";
import { Resume } from "../resume";

export function LookForm({ resume }: { resume: Resume }) {
  const update = useMutation(api.resume.updateResume);
  const { theme, metadata } = resume;
  const colour = theme.primaryColor?.toLowerCase();

  const changeTheme = (theme: Partial<Resume["theme"]>) => update({ id: resume._id, theme });

  return (
    <div className="flex flex-col gap-7">
      <Choices
        legend="Layout"
        name="layout"
        choices={LAYOUTS}
        value={metadata.layout ?? LAYOUTS[0].id}
        onChange={(layout) => update({ id: resume._id, layout })}
      />
      <Choices
        legend="Font"
        name="font"
        choices={FONTS.map((font) => ({ id: font, label: font }))}
        value={theme.fontFamily}
        onChange={(fontFamily) => changeTheme({ fontFamily })}
      />
      <Choices
        legend="Text size"
        name="size"
        choices={TEXT_SIZES}
        value={String(theme.fontSizes?.p ?? NORMAL_SIZE)}
        onChange={(size) => changeTheme({ fontSizes: { ...theme.fontSizes, p: Number(size) } })}
      />
      <fieldset className="flex flex-col">
        <legend className="mb-4 text-[15px] font-semibold leading-none">Colour</legend>
        <div className="flex gap-3">
          {COLOURS.map(({ name, value }) => (
            <button
              key={value}
              type="button"
              aria-label={name}
              aria-pressed={colour === value.toLowerCase()}
              onClick={() => changeTheme({ primaryColor: value })}
              style={{ backgroundColor: value }}
              className={cn(
                "press size-11 rounded-full ring-offset-[3px] ring-offset-card",
                colour === value.toLowerCase() && "ring-2 ring-ink"
              )}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}
