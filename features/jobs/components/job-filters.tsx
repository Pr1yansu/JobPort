import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type JobFiltersProps = {
  choices: string[];
  only: string;
  words: string;
  onOnly: (choice: string) => void;
  onWords: (words: string) => void;
};

export function JobFilters({ choices, only, words, onOnly, onWords }: JobFiltersProps) {
  return (
    <>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {choices.map((choice) => (
          <button
            key={choice}
            type="button"
            aria-pressed={choice === only}
            onClick={() => onOnly(choice)}
            className={cn(
              "press min-h-11 flex-none rounded-[10px] border px-4 text-[15px] font-semibold",
              choice === only
                ? "border-ink bg-ink text-white"
                : "border-line bg-card hover:border-ink/40"
            )}
          >
            {choice}
          </button>
        ))}
      </div>
      <label className="flex min-h-11 items-center gap-2.5 rounded-[10px] border border-line bg-card px-3.5 focus-within:border-ink md:w-[280px]">
        <Search className="size-[18px] flex-none text-soft" />
        <input
          type="search"
          aria-label="Search jobs"
          placeholder="Title, company or skill"
          value={words}
          onChange={(event) => onWords(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-soft/80 focus-visible:outline-none"
        />
      </label>
    </>
  );
}
