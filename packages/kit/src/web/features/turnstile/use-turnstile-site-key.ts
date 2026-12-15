import { queryOptions, useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "@/web/lib/api";

const configSchema = z.object({ siteKey: z.string().min(1) });

/** The site key changes only with a deploy: fetched once per visit. */
export const turnstileSiteKeyQuery = queryOptions({
  queryKey: ["turnstile"],
  queryFn: async () => {
    const response = await api.api.turnstile.$get();
    return configSchema.parse(await response.json()).siteKey;
  },
  staleTime: Number.POSITIVE_INFINITY,
});

/** The public key to give the Turnstile component; undefined while it loads. */
export function useTurnstileSiteKey() {
  return useQuery(turnstileSiteKeyQuery).data;
}
