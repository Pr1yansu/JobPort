import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InferResponseType } from "hono";
import { toast } from "sonner";
import { client } from "@/lib/rpc";
import type { Job } from "@/features/jobs/job";

type Sent = InferResponseType<(typeof client.api.data.applications)["$get"]>;
export type Application = Sent["applications"][number];
export type Step = NonNullable<Application["status"]>;

const KEY = ["applications"];

export const useApplications = () =>
  useQuery({
    queryKey: KEY,
    queryFn: async () => (await client.api.data.applications.$get()).json(),
  });

/** The signed-in person's application for one job, if they sent one. */
export const useApplicationFor = (jobId: string) =>
  useApplications().data?.applications.find(({ job }) => job?.id === jobId);

type Answer = { success: boolean; message: string };

/**
 * Sends or takes back an application. The screen changes at once, and goes back
 * to how it was when the server says no.
 */
const useChange = (
  send: (job: Job) => Promise<Answer>,
  change: (sent: Application[], job: Job) => Application[]
) => {
  const cache = useQueryClient();

  return useMutation({
    mutationFn: async (job: Job) => {
      const { success, message } = await send(job);
      if (!success) throw new Error(message);
    },
    onMutate: async (job) => {
      await cache.cancelQueries({ queryKey: KEY });
      const before = cache.getQueryData<Sent>(KEY);
      cache.setQueryData<Sent>(KEY, { applications: change(before?.applications ?? [], job) });
      return { before };
    },
    onError: (error, _job, context) => {
      cache.setQueryData(KEY, context?.before);
      toast.error(error.message);
    },
    onSettled: () => cache.invalidateQueries({ queryKey: KEY }),
  });
};

export const useApply = () =>
  useChange(
    async (job) =>
      (await client.api.data.jobs.apply[":id"].$patch({ param: { id: job.id } })).json(),
    (sent, job) => [
      {
        id: `sending-${job.id}`,
        status: "APPLIED",
        appliedDate: new Date().toISOString(),
        job: { id: job.id, title: job.title, deadline: job.deadline, company: job.company },
      },
      ...sent,
    ]
  );

export const useTakeBack = () =>
  useChange(
    async (job) =>
      (await client.api.data.applications[":jobId"].$delete({ param: { jobId: job.id } })).json(),
    (sent, job) => sent.filter((application) => application.job?.id !== job.id)
  );
