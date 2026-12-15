import { queryOptions } from "@tanstack/react-query";

import { api } from "@/web/lib/api";
import { authClient } from "@/web/lib/auth";

/** The signed-in person and their session, or null. Fresh for 5 minutes, like the server's cookie cache. */
export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: async () => {
    const { data, error } = await authClient.getSession();
    if (error) {
      throw new Error(error.message ?? "Couldn’t read your session.");
    }
    return data;
  },
  staleTime: 5 * 60 * 1000,
});

/** Whether anyone has an account yet: the first person creates one, everyone after is invited. */
export const setupQuery = queryOptions({
  queryKey: ["setup"],
  queryFn: async () => {
    const response = await api.api.setup.$get();
    if (!response.ok) {
      throw new Error("Couldn’t reach the server.");
    }
    return response.json();
  },
});
