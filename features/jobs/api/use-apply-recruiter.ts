import { useMutation } from "@tanstack/react-query";
import { InferResponseType } from "hono";

import { client } from "@/lib/rpc";

type ResponseType = InferResponseType<
  (typeof client.api.data.jobs.applyAsRecruiter)["$post"]
>;

export const useApplyRecruiter = () => {
  const mutation = useMutation<ResponseType, Error, void>({
    mutationFn: async () => {
      const response = await client.api.data.jobs.applyAsRecruiter["$post"]();
      return await response.json();
    },
  });

  return mutation;
};
