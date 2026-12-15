import { useToast } from "@/web/design-system/primitives/toast";
import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { expectSuccess } from "@/web/dashkit/resources/read-response";
import { api } from "@/web/lib/api";

import { «resource»Keys } from "./«resource»-queries";
import type { «Resource», «Resources»Page } from "./«resource»-queries";
import { useRestore«Resource» } from "./use-restore-«resource»";

/** Deletes a «resource» at once, then offers Undo in a toast instead of asking first. */
export function useDelete«Resource»() {
  const toast = useToast();
  const restore«Resource» = useRestore«Resource»();

  return useOptimisticMutation({
    mutationFn: («resource»: «Resource») =>
      expectSuccess(api.api.«resources»[":id"].$delete({ param: { id: «resource».id } })),
    queryKey: «resource»Keys.all,
    errorTitle: "Couldn’t delete the «resource»",
    optimistic: («resource», queryClient) => {
      queryClient.setQueriesData<«Resources»Page>(
        { queryKey: «resource»Keys.lists },
        (page) =>
          page && {
            items: page.items.filter((item) => item.id !== «resource».id),
            total: page.total - 1,
          },
      );
    },
    onSuccess: (_result, «resource») => {
      toast.show({
        title: `Deleted “${«resource».name}”`,
        type: "success",
        action: { label: "Undo", onClick: () => restore«Resource».mutate(«resource») },
      });
    },
  });
}
