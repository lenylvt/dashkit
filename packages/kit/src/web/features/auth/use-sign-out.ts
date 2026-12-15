import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { useToast } from "@/web/design-system/primitives/toast";
import { authClient } from "@/web/lib/auth";

/** Signs out, forgets every cached response (the next person on this device sees none), then shows sign-in. */
export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();

  const signOut = async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.show({
        title: "Couldn’t sign out",
        description: "Check your connection, then try again.",
        type: "error",
        action: { label: "Retry", onClick: () => void signOut() },
      });
      return;
    }
    queryClient.clear();
    await navigate({ to: "/sign-in" });
  };

  return signOut;
}
