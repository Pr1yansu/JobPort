import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InferResponseType } from "hono";
import { toast } from "sonner";
import { client } from "@/lib/rpc";

const api = client.api.data.users;
const KEY = ["users"];

export type Person = InferResponseType<(typeof api.users)["$get"]>[number];

/** Everybody with an account. Only an admin gets an answer. */
export const usePeople = () =>
  useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const response = await api.users.$get();
      if (!response.ok) throw new Error("Only an admin can see this list");
      return response.json();
    },
    retry: false,
  });

const CHANGES = {
  makeRecruiter: api.promote.recruiter[":id"],
  makeAdmin: api.promote.admin[":id"],
  makeUser: api.demote.user[":id"],
  ban: api.ban[":id"],
  unban: api.unban[":id"],
};

export type Change = keyof typeof CHANGES;

export const useChangePerson = () => {
  const cache = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, change }: { id: string; change: Change }) => {
      const { success, message } = await (await CHANGES[change].$patch({ param: { id } })).json();
      if (!success) throw new Error(message);
      return message;
    },
    onSuccess: (message) => {
      toast.success(message);
      return cache.invalidateQueries({ queryKey: KEY });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
