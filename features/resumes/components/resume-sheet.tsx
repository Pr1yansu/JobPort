import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { NORMAL_SIZE } from "../look";
import { PublishedResume } from "../resume";
import { fluencyOf, isEmptyItem, Item } from "../section-kinds";

type SheetSection = PublishedResume["sections"][number];

/** The resume itself, as it is read and printed. */
export function ResumeSheet({ resume }: { resume: PublishedResume }) {
  const { title, basicDetails, theme, metadata } = resume;
  const sections = resume.sections
    .map((section) => ({
      ...section,
      items: section.content.items.filter((item) => !isEmptyItem(item)) as Item[],
    }))
    .filter((section) => section.items.length);

  const { fullName, contactEmail, phone, address } = basicDetails;
  const twoColumns = metadata.layout === "two-column";

  return (
    <article
      style={{
        // Everything inside is sized in em, so the text size scales the whole sheet.
        fontSize: theme.fontSizes?.p ?? NORMAL_SIZE,
        fontFamily: `"${theme.fontFamily || "Arial"}", Arial, sans-serif`,
        lineHeight: theme.lineHeight ?? 1.5,
        ["--accent" as string]: theme.primaryColor || "#0F1115",
      }}
      className="mx-auto w-full max-w-[794px] bg-white px-7 py-9 text-ink sm:min-h-[1123px] sm:px-14 sm:py-14 print:min-h-0 print:max-w-none print:p-0"
    >
      <header className="border-b-2 border-[--accent] pb-[1.4em]">
        <h2 className="text-[2.7em] font-bold leading-[1.05] tracking-[-0.02em] text-[--accent]">
          {fullName}
        </h2>
        {title && <p className="mt-[0.35em] text-[1.3em]">{title}</p>}
        <p className="mt-[0.9em] flex flex-wrap gap-x-[1.5em] gap-y-[0.2em]">
          {address && <span>{address}</span>}
          {contactEmail && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}
          {phone && <a href={`tel:${phone}`}>{phone}</a>}
        </p>
      </header>
      <div
        className={cn(
          "pt-[1.8em]",
          twoColumns ? "gap-x-[3em] sm:columns-2 print:columns-2" : "flex flex-col gap-[1.8em]"
        )}
      >
        {sections.map((section) => (
          <SheetSection key={section._id} section={section} spaced={twoColumns} />
        ))}
      </div>
    </article>
  );
}

type SheetSectionProps = {
  section: SheetSection & { items: Item[] };
  spaced: boolean;
};

const SheetSection = ({ section: { type, content, items }, spaced }: SheetSectionProps) => (
  <section className={cn("break-inside-avoid-column", spaced && "mb-[1.8em]")}>
    <h3 className="mb-[0.6em] text-[1.25em] font-bold leading-tight text-[--accent]">
      {content.title}
    </h3>
    {NAMES[type] ? (
      <p>{items.map(NAMES[type]).join(", ")}</p>
    ) : (
      <div className="flex flex-col gap-[1.1em]">
        {items.map((item, at) => (
          <SheetItem key={at} item={item} />
        ))}
      </div>
    )}
  </section>
);

/** Kinds whose entries fit on one line together. */
const NAMES: Record<string, (item: Item) => string> = {
  skills: ({ skillName }) => String(skillName),
  hobbies: ({ title }) => String(title),
  languages: ({ languageName, level }) =>
    `${languageName} (${fluencyOf(level).word.toLowerCase()})`,
};

const SheetItem = ({ item }: { item: Item }) => {
  const { role, degree, title, company, location, institute, description, url } = item;
  const place = [company, location, institute].filter(Boolean).join(", ");
  const heading = role || degree || title;

  return (
    <div className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-[1.5em]">
        <h4 className="font-bold">{heading || place}</h4>
        <span className="text-soft">{timeOf(item)}</span>
      </div>
      {heading && place && <p>{place}</p>}
      {description && <p className="mt-[0.3em] whitespace-pre-line">{description}</p>}
      {url && <SheetLink url={String(url)} />}
    </div>
  );
};

/** Only web addresses become links, so nobody can hide a script behind one. */
const SheetLink = ({ url }: { url: string }) =>
  /^https?:\/\//.test(url) ? (
    <a href={url} rel="noopener noreferrer" className="break-all underline underline-offset-2">
      {url.replace(/^https?:\/\/(www\.)?/, "")}
    </a>
  ) : (
    <p className="break-all">{url}</p>
  );

const monthOf = (date: Item[string]) => {
  const day = new Date(String(date ?? ""));
  return Number.isNaN(day.getTime()) ? "" : format(day, "MMM yyyy");
};

const timeOf = ({ startDate, endDate, passoutYear, role }: Item) => {
  if (passoutYear) return monthOf(passoutYear);
  const from = monthOf(startDate);
  const to = monthOf(endDate) || (role && from ? "now" : "");
  return [from, to].filter(Boolean).join(" to ");
};
