import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { toast } from "sonner";
import { client } from "@/lib/rpc";

const api = client.api.data.companies;

type Directory = InferResponseType<(typeof api)["$get"]>;
export type ListedCompany = Directory["companies"][number];
export type Company = NonNullable<InferResponseType<(typeof api)[":id"]["$get"]>["company"]>;
export type CompanyValues = InferRequestType<(typeof api)["$post"]>["json"];

const KEY = ["companies"];

export const useCompanies = () =>
  useQuery({ queryKey: KEY, queryFn: async () => (await api.$get()).json() });

export const useCompany = (id: string) =>
  useQuery({
    queryKey: [...KEY, id],
    queryFn: async () => (await api[":id"].$get({ param: { id } })).json(),
  });

type Answer = { success: boolean; message: string };

/** Sends a change, says how it went and brings the companies on screen up to date. */
const useChange = <Input, Result extends Answer>(send: (input: Input) => Promise<Result>) => {
  const cache = useQueryClient();

  return useMutation({
    mutationFn: async (input: Input) => {
      const result = await send(input);
      if (!result.success) throw new Error(result.message);
      return result;
    },
    onSuccess: ({ message }) => {
      toast.success(message);
      // Jobs show their company too.
      return Promise.all([
        cache.invalidateQueries({ queryKey: KEY }),
        cache.invalidateQueries({ queryKey: ["jobs"] }),
      ]);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useAddCompany = () =>
  useChange(async (json: CompanyValues) => (await api.$post({ json })).json());

export const useUpdateCompany = (id: string) =>
  useChange(async (json: CompanyValues) =>
    (await api.update[":id"].$put({ param: { id }, json })).json()
  );

export const useDeleteCompany = () =>
  useChange(async (id: string) => (await api.delete[":id"].$delete({ param: { id } })).json());

export const useFollowCompany = () =>
  useChange(async (id: string) => (await api.follow[":id"].$patch({ param: { id } })).json());
