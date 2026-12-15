import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";
import type { «Resource»Input } from "@/shared/«resources»";

import { «resource»Keys } from "./«resource»-queries";
import type { «Resource», «Resources»Page } from "./«resource»-queries";

type «Resource»Update = { id: string; patch: Partial<«Resource»Input> };

/** Changes a «resource»; its page and every list show the change at once. */
export function useUpdate«Resource»() {
  return useOptimisticMutation({
    mutationFn: ({ id, patch }: «Resource»Update) =>
      readResponse(api.api.«resources»[":id"].$patch({ param: { id }, json: patch })),
    queryKey: «resource»Keys.all,
    errorTitle: "Couldn’t save the «resource»",
    optimistic: ({ id, patch }, queryClient) => {
      const apply = («resource»: «Resource») =>
        «resource».id === id ? { ...«resource», ...patch, updatedAt: new Date().toISOString() } : «resource»;
      queryClient.setQueryData<«Resource»>(
        «resource»Keys.detail(id),
        («resource») => «resource» && apply(«resource»),
      );
      queryClient.setQueriesData<«Resources»Page>(
        { queryKey: «resource»Keys.lists },
        (page) => page && { ...page, items: page.items.map(apply) },
      );
    },
  });
}
