import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";
import type { «Resource»Input } from "@/shared/«resources»";

import { «resource»Keys } from "./«resource»-queries";
import type { «Resource», «Resources»Page } from "./«resource»-queries";

/** Creates a «resource»; it shows at the top of every list before the server answers. */
export function useCreate«Resource»() {
  return useOptimisticMutation({
    mutationFn: (input: «Resource»Input) => readResponse(api.api.«resources».$post({ json: input })),
    queryKey: «resource»Keys.all,
    errorTitle: "Couldn’t create the «resource»",
    optimistic: (input, queryClient) => {
      const now = new Date().toISOString();
      // A temporary id until the server's list replaces this row.
      const draft: «Resource» = {
        ...input,
        id: `pending-${crypto.randomUUID()}`,
        createdBy: null,
        createdAt: now,
        updatedAt: now,
      };
      queryClient.setQueriesData<«Resources»Page>(
        { queryKey: «resource»Keys.lists },
        (page) => page && { items: [draft, ...page.items], total: page.total + 1 },
      );
    },
  });
}

/** Rows created at the click carry a temporary id: they can't be opened or changed yet. */
export function isPending«Resource»(«resource»: «Resource») {
  return «resource».id.startsWith("pending-");
}
