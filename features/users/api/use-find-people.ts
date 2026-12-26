import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

const api = client.api.data.users;

export type FoundPerson = { id: string; name: string; image: string | null; email?: string };

/** People by the start of a name or by their whole email address. */
export const useFindPeople = (words: string) =>
  useQuery<FoundPerson[]>({
    queryKey: ["people", "found", words],
    queryFn: async () => (await api.search.$get({ query: { words } })).json(),
    enabled: words.length > 2,
  });

export const usePeopleByIds = (ids: string[]) =>
  useQuery<FoundPerson[]>({
    queryKey: ["people", "named", ids],
    queryFn: async () => (await api.named.$get({ query: { ids: ids.join(",") } })).json(),
    enabled: ids.length > 0,
    placeholderData: (people) => people?.filter((person) => ids.includes(person.id)),
  });
