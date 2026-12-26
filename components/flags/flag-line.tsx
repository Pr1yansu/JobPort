import { Flag } from "./flag";

type FlagLineProps = {
  word: string;
  label: string;
};

/** How far a flag hangs below the line at its place along the rope, in pixels. */
const drop = (index: number, count: number) => {
  const along = (index + 0.5) / count;
  return Math.round(44 * 4 * along * (1 - along)) - 6;
};

/** A word spelled in signal flags on a slack rope. */
export function FlagLine({ word, label }: FlagLineProps) {
  const letters = word.split("");

  return (
    <div
      role="img"
      aria-label={label}
      className="relative grid gap-2 pt-4 md:gap-3"
      style={{ gridTemplateColumns: `repeat(${letters.length}, minmax(0, 1fr))` }}
    >
      <svg
        viewBox="0 0 700 60"
        preserveAspectRatio="none"
        className="absolute -inset-x-14 top-0 h-16 w-[calc(100%+7rem)]"
      >
        <path
          d="M0 0Q350 104 700 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {letters.map((letter, i) => (
        <div key={i} style={{ paddingTop: Math.max(0, drop(i, letters.length)) }}>
          <div className="origin-top animate-sway" style={{ animationDelay: `${-i * 0.37}s` }}>
            <Flag name={letter} className="h-auto w-full outline-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
