import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useToast } from "@/web/design-system/primitives/toast";
import { authClient } from "@/web/lib/auth";

import { passkeysQuery } from "./passkey-queries";

// The person closed the system prompt: nothing to report.
const CANCELLED = "AUTH_CANCELLED";

/**
 * Adds a passkey on this device. Not optimistic: the device creates it, so the list waits for it;
 * the button shows progress meanwhile.
 */
export function useAddPasskey() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.passkey.addPasskey();
      if (error && !("code" in error && error.code === CANCELLED)) {
        throw new Error(error.message ?? "Your device didn’t create the passkey.");
      }
      return error === null;
    },
    onSuccess: (isAdded) => {
      if (isAdded) {
        toast.show({ title: "Passkey added", description: "Next time, sign in with one touch." });
      }
    },
    onError: (error) => {
      toast.show({ title: "Couldn’t add a passkey", description: error.message, type: "error" });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: passkeysQuery.queryKey }),
  });
}
