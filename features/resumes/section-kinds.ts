/** One entry of a section, like a job or a school. Which keys it has depends on the kind. */
export type Item = Record<string, string | number | undefined>;

export type Field = {
  key: string;
  label: string;
  kind: "text" | "long" | "date" | "link" | "email" | "phone" | "fluency";
};

type SectionKind = {
  title: string;
  /** What one entry is called: "Add another job". */
  one: string;
  fields: Field[];
  /** The entries are only names, so they fit in one text box with commas in between. */
  namesOnly?: boolean;
};

const started: Field = { key: "startDate", label: "From", kind: "date" };
const ended: Field = { key: "endDate", label: "To", kind: "date" };
const title: Field = { key: "title", label: "Title", kind: "text" };
const description: Field = { key: "description", label: "What it was about", kind: "long" };
const link: Field = { key: "url", label: "Link", kind: "link" };

export const SECTION_KINDS: Record<string, SectionKind> = {
  experience: {
    title: "Experience",
    one: "job",
    fields: [
      { key: "role", label: "Role", kind: "text" },
      { key: "company", label: "Company", kind: "text" },
      { key: "location", label: "Place", kind: "text" },
      started,
      ended,
      { key: "description", label: "What you did", kind: "long" },
    ],
  },
  education: {
    title: "Education",
    one: "school",
    fields: [
      { key: "degree", label: "Degree", kind: "text" },
      { key: "institute", label: "School", kind: "text" },
      { key: "passoutYear", label: "Finished", kind: "date" },
    ],
  },
  skills: {
    title: "Skills",
    one: "skill",
    fields: [{ key: "skillName", label: "Skills", kind: "text" }],
    namesOnly: true,
  },
  projects: {
    title: "Projects",
    one: "project",
    fields: [title, description, link, started, ended],
  },
  certifications: {
    title: "Certificates",
    one: "certificate",
    fields: [title, description, link, { ...started, label: "Received" }],
  },
  languages: {
    title: "Languages",
    one: "language",
    fields: [
      { key: "languageName", label: "Language", kind: "text" },
      { key: "level", label: "How well", kind: "fluency" },
    ],
  },
  hobbies: {
    title: "Hobbies",
    one: "hobby",
    fields: [{ key: "title", label: "Hobbies", kind: "text" }],
    namesOnly: true,
  },
  custom: {
    title: "Something else",
    one: "entry",
    fields: [title, description, link, started, ended],
  },
};

/** Levels are kept as 1 to 10. People read them as words. */
export const FLUENCY = [
  { level: 3, word: "Basic" },
  { level: 6, word: "Good" },
  { level: 8, word: "Fluent" },
  { level: 10, word: "Native" },
];

export const fluencyOf = (level: Item[string]) =>
  FLUENCY.find((step) => Number(level ?? 1) <= step.level) ?? FLUENCY[FLUENCY.length - 1];

export const isEmptyItem = ({ level, ...texts }: Item) =>
  !Object.values(texts).some((text) => String(text ?? "").trim());
