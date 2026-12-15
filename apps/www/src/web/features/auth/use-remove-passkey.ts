import { useOptimisticMutation } from "@/web/dashkit/resources/use-optimistic-mutation";
import { authClient } from "@/web/lib/auth";

import { passkeysQuery } from "./passkey-queries";

/** Removes a passkey: gone from the list at the click, back with a toast if the server refuses. */
export function useRemovePasskey() {
  return useOptimisticMutation({
    mutationFn: async (id: string) => {
      const { error } = await authClient.passkey.deletePasskey({ id });
      if (error) {
        throw new Error(error.message ?? "The server kept it.");
      }
    },
    queryKey: passkeysQuery.queryKey,
    optimistic: (id, queryClient) => {
      queryClient.setQueryData(passkeysQuery.queryKey, (passkeys) =>
        passkeys?.filter((passkey) => passkey.id !== id),
      );
    },
    errorTitle: "Couldn’t remove the passkey",
  });
}
