import { Job } from "./job";

const skillIds = (job: Job) => job.jobSkills.map(({ skill }) => skill.id);

/**
 * Puts the jobs first that share most skills with the ones somebody liked.
 * Jobs that share equally many keep their order, so the next to close comes first.
 */
export const rankJobs = (jobs: Job[], likedIds: Set<string | undefined>) => {
  const liked = new Set(jobs.filter((job) => likedIds.has(job.id)).flatMap(skillIds));

  return jobs
    .filter((job) => !likedIds.has(job.id))
    .map((job) => ({ job, shared: skillIds(job).filter((id) => liked.has(id)).length }))
    .sort((a, b) => b.shared - a.shared);
};
