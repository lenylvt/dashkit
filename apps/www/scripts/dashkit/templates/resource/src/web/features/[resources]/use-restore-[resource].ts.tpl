import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { readResponse } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";

import { «resource»Keys } from "./«resource»-queries";
import type { «Resource», «Resources»Page } from "./«resource»-queries";

/** Brings a deleted «resource» back: the Undo of a delete. */
export function useRestore«Resource»() {
  return useOptimisticMutation({
    mutationFn: («resource»: «Resource») =>
      readResponse(api.api.«resources»[":id"].restore.$post({ param: { id: «resource».id } })),
    queryKey: «resource»Keys.all,
    errorTitle: "Couldn’t bring the «resource» back",
    optimistic: («resource», queryClient) => {
      queryClient.setQueriesData<«Resources»Page>(
        { queryKey: «resource»Keys.lists },
        (page) => page && { items: [«resource», ...page.items], total: page.total + 1 },
      );
    },
  });
}
