import { cn } from "@/lib/utils";

type ChoicesProps = {
  legend: string;
  name: string;
  choices: { id: string; label: string }[];
  value?: string;
  onChange: (id: string) => void;
  children?: React.ReactNode;
};

/** A handful of answers, all in sight, one of them picked. */
export const Choices = ({ legend, name, choices, value, onChange, children }: ChoicesProps) => (
  <fieldset className="flex flex-col gap-2">
    <legend className="mb-2 text-[15px] font-semibold leading-none">{legend}</legend>
    <div className="flex flex-wrap gap-2">
      {choices.map(({ id, label }) => (
        <label
          key={id}
          className={cn(
            "press flex min-h-11 cursor-pointer items-center rounded-[10px] border px-4 text-[15px] font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-yellow",
            value === id
              ? "border-ink bg-ink text-white"
              : "border-line bg-card hover:border-ink/40"
          )}
        >
          <input
            type="radio"
            name={name}
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </div>
    {children}
  </fieldset>
);
