import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryClient, QueryKey } from "@tanstack/react-query";

import { useToast } from "@/web/design-system/primitives/toast";

import { errorMessage } from "./api-error";

type OptimisticMutationOptions<Variables, Result> = {
  mutationFn: (variables: Variables) => Promise<Result>;
  /** Every query the change touches: cancelled, saved, then refreshed from the server. */
  queryKey: QueryKey;
  /** Writes the expected result into the cache at once, before the server answers. */
  optimistic: (variables: Variables, queryClient: QueryClient) => void;
  /** Says what failed: "Couldn’t save the project". */
  errorTitle: string;
  onSuccess?: (result: Result, variables: Variables) => void;
};

/**
 * A mutation whose result shows at the click: the cache is written first, put back if the server
 * refuses (with a toast that says why and retries), and replaced by the server's truth after.
 */
export function useOptimisticMutation<Variables, Result>({
  mutationFn,
  queryKey,
  optimistic,
  errorTitle,
  onSuccess,
}: OptimisticMutationOptions<Variables, Result>) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const mutation = useMutation({
    mutationFn,
    onMutate: async (variables: Variables) => {
      await queryClient.cancelQueries({ queryKey });
      const snapshot = queryClient.getQueriesData({ queryKey });
      optimistic(variables, queryClient);
      return { snapshot };
    },
    onError: (error, variables, context) => {
      for (const [key, data] of context?.snapshot ?? []) {
        queryClient.setQueryData(key, data);
      }
      toast.show({
        title: errorTitle,
        description: errorMessage(error),
        type: "error",
        action: { label: "Retry", onClick: () => mutation.mutate(variables) },
      });
    },
    onSuccess,
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  return mutation;
}
