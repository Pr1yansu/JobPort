import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";

import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { ZodError } from "zod";

type AddJobRequestType = InferRequestType<
  (typeof client.api.data.jobs.create.job)["$post"]
>["json"];
type AddJobResponseType = InferResponseType<
  (typeof client.api.data.jobs.create.job)["$post"]
>;

type getJobResponseType = InferResponseType<
  (typeof client.api.data.jobs)["$get"]
>;
type getJobDetailsResponseType = InferResponseType<
  (typeof client.api.data.jobs)[":id"]["$get"]
>;
export const useAddJob = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<AddJobResponseType, Error, AddJobRequestType>({
    mutationFn: async (json) => {
      const response = await client.api.data.jobs.create.job["$post"]({ json });
      return await response.json();
    },
    onSuccess: ({ message, success }) => {
      if (success) {
        toast.success(message);
        queryClient.invalidateQueries({
          queryKey: ["jobs"],
        });
        queryClient.invalidateQueries({
          queryKey: ["postedJobs"],
        });
      } else {
        toast.error(message);
      }
    },
    onError: (error) => {
      if (error instanceof ZodError) {
        return toast.error(error.errors[0].message);
      }
      toast.error(error.message);
    },
  });

  return mutation;
};

/** All jobs that are open today, the next one to close first. */
export const useGetJob = () => {
  const query = useQuery<getJobResponseType, Error>({
    queryKey: ["jobs"],
    queryFn: async () => {
      const response = await client.api.data.jobs.$get({ query: {} });
      return await response.json();
    },
  });

  return query;
};

export const useGetJobDetails = (id: string) => {
  const query = useQuery<getJobDetailsResponseType, Error>({
    queryKey: ["jobDetails", id],
    queryFn: async () => {
      const response = await client.api.data.jobs[":id"].$get({
        param: {
          id,
        },
      });
      return await response.json();
    },
  });

  return query;
};

type GetPostedJobsResponseType = InferResponseType<
  (typeof client.api.data.jobs.get)["posted-jobs"]["$get"]
>;

export const useGetPostedJobs = () => {
  const query = useQuery<GetPostedJobsResponseType, Error>({
    queryKey: ["postedJobs"],
    queryFn: async () => {
      const response = await client.api.data.jobs.get["posted-jobs"]["$get"]();
      return await response.json();
    },
  });

  return query;
};

