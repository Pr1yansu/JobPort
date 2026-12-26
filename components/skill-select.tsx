"use client";

import Select from "react-select/creatable";

type Skill = { id: string; label: string };

type SkillSelectProps = {
  skills: Skill[];
  value: string[];
  onChange: (ids: string[]) => void;
  onCreate: (label: string) => void;
  adding?: boolean;
  id?: string;
};

/** Picks several skills. One that isn't in the list yet can be typed and added. */
export default function SkillSelect({
  skills,
  value,
  onChange,
  onCreate,
  adding,
  id,
}: SkillSelectProps) {
  return (
    <Select<Skill, true>
      isMulti
      unstyled
      inputId={id}
      isLoading={adding}
      options={skills}
      value={skills.filter((skill) => value.includes(skill.id))}
      getOptionValue={(skill) => skill.id}
      getOptionLabel={(skill) => skill.label}
      getNewOptionData={(typed, label) => ({ id: typed, label: String(label) })}
      formatCreateLabel={(typed) => `Add "${typed}"`}
      placeholder="Java, PostgreSQL, Docker"
      noOptionsMessage={() => "Type to add a skill"}
      onChange={(picked) => onChange(picked.map((skill) => skill.id))}
      onCreateOption={onCreate}
      classNames={{
        control: ({ isFocused }) =>
          `!min-h-[50px] rounded-[10px] border-[1.5px] bg-card px-2.5 ${isFocused ? "border-ink" : "border-line"}`,
        valueContainer: () => "gap-1.5 py-1.5",
        placeholder: () => "px-1 text-soft/80",
        input: () => "px-1",
        multiValue: () => "rounded-lg bg-ground",
        multiValueLabel: () => "py-1.5 pl-3 text-[15px] font-semibold",
        multiValueRemove: () => "rounded-r-lg px-2 text-soft hover:text-destructive",
        clearIndicator: () => "px-1 text-soft hover:text-ink",
        dropdownIndicator: () => "px-1 text-soft",
        menu: () => "z-20 mt-2 rounded-2xl border border-line bg-card p-1.5 shadow-lg",
        option: ({ isFocused }) =>
          `min-h-10 cursor-pointer rounded-lg px-3 py-2 text-[15px] ${isFocused ? "bg-ground" : ""}`,
        noOptionsMessage: () => "px-3 py-2 text-soft",
      }}
    />
  );
}
