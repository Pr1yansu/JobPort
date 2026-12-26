import { useMemo, useState } from "react";
import { Job } from "./job";

const EVERYTHING = "All";

const matchesWords = (job: Job, words: string) =>
  [
    job.title,
    job.company.name,
    job.company.address,
    ...job.jobSkills.map(({ skill }) => skill.label),
  ]
    .join(" ")
    .toLowerCase()
    .includes(words.trim().toLowerCase());

/** Narrows the list by one place or kind of work, and by what is typed. */
export const useJobFilter = (jobs: Job[]) => {
  const [only, setOnly] = useState(EVERYTHING);
  const [words, setWords] = useState("");

  // Only offers what exists, so no filter leads to an empty list by itself.
  const choices = useMemo(() => {
    const places = jobs.map((job) => job.jobLocation.label);
    const kinds = jobs.map((job) => job.jobType.label);
    return Array.from(new Set([EVERYTHING, ...places.sort(), ...kinds.sort()]));
  }, [jobs]);

  const found = useMemo(
    () =>
      jobs.filter(
        (job) =>
          (only === EVERYTHING || job.jobLocation.label === only || job.jobType.label === only) &&
          matchesWords(job, words)
      ),
    [jobs, only, words]
  );

  const clear = () => {
    setOnly(EVERYTHING);
    setWords("");
  };

  return { choices, only, setOnly, words, setWords, found, clear };
};
