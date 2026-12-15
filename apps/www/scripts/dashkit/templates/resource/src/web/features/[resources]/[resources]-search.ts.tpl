import { z } from "zod";

import { «RESOURCE»_SORT_KEYS, «resource»ListQuerySchema } from "@/shared/«resources»";
import type { «Resource»SortKey } from "@/shared/«resources»";

/** The «resources» page's URL: the list's query, and new=true while the create dialog is open. */
export const «resources»SearchSchema = «resource»ListQuerySchema.extend({
  new: z.boolean().optional().catch(undefined),
});

export type «Resources»Search = z.infer<typeof «resources»SearchSchema>;

/** The list's defaults, kept out of the URL so a plain /«resources» stays plain. */
export const «RESOURCES»_SEARCH_DEFAULTS = «resource»ListQuerySchema.parse({});

export function is«Resource»SortKey(id: string): id is «Resource»SortKey {
  return «RESOURCE»_SORT_KEYS.some((key) => key === id);
}
