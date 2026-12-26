import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InferResponseType } from "hono";
import { toast } from "sonner";
import { client } from "@/lib/rpc";

type Received = InferResponseType<(typeof client.api.data.jobs.get.all.applicants)["$get"]>;
export type Applicant = Received["applicants"][number];
export type Step = Applicant["status"];

const KEY = ["applicants"];

/** Everybody who applied for a job this person posted. */
export const useApplicants = () =>
  useQuery({
    queryKey: KEY,
    queryFn: async () => (await client.api.data.jobs.get.all.applicants.$get()).json(),
  });

/** Puts somebody one step on. The card moves at once and comes back if the server says no. */
export const useMoveApplicant = () => {
  const cache = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Step }) => {
      const response = await client.api.data.jobs.applicant[":id"].$patch({
        param: { id },
        json: { status },
      });
      const { success, message } = await response.json();
      if (!success) throw new Error(message);
    },
    onMutate: async ({ id, status }) => {
      await cache.cancelQueries({ queryKey: KEY });
      const before = cache.getQueryData<Received>(KEY);
      cache.setQueryData<Received>(KEY, (received) =>
        received && {
          ...received,
          applicants: received.applicants.map((person) =>
            person.id === id ? { ...person, status } : person
          ),
        }
      );
      return { before };
    },
    onError: (error, _move, context) => {
      cache.setQueryData(KEY, context?.before);
      toast.error(error.message);
    },
    onSettled: () => cache.invalidateQueries({ queryKey: KEY }),
  });
};
