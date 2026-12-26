import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { client } from "@/lib/rpc";

const api = client.api.data.jobs;
const KEY = ["job-options"];

/** What a job can be: its places, kinds, levels of experience and skills. */
export const useJobOptions = () =>
  useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const [places, kinds, levels, skills] = await Promise.all([
        api.jobLocations.$get().then((answer) => answer.json()),
        api.jobTypes.$get().then((answer) => answer.json()),
        api.experienceLevels.$get().then((answer) => answer.json()),
        api.skills.$get().then((answer) => answer.json()),
      ]);
      return {
        places: places.jobLocations,
        kinds: kinds.jobTypes,
        levels: levels.experienceLevels,
        skills: skills.skills,
      };
    },
  });

/** Adds a skill that isn't in the list and hands back its id, so it can be picked at once. */
export const useAddSkill = () => {
  const cache = useQueryClient();

  return useMutation({
    mutationFn: async (label: string) => {
      const value = label.trim().toLowerCase().replace(/\s+/g, "-");
      const response = await api.add.skills.$post({ json: { label: label.trim(), value } });
      const { id, message } = await response.json();
      if (!id) throw new Error(message);
      await cache.invalidateQueries({ queryKey: KEY });
      return { id };
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
