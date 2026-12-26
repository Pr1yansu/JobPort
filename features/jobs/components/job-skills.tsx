type JobSkillsProps = {
  skills: { id: string; label: string }[];
};

export function JobSkills({ skills }: JobSkillsProps) {
  if (!skills.length) return null;

  return (
    <ul aria-label="Skills" className="flex flex-wrap gap-2">
      {skills.map(({ id, label }) => (
        <li key={id} className="rounded-lg bg-ground px-3 py-2 text-[15px] font-semibold">
          {label}
        </li>
      ))}
    </ul>
  );
}
