import { z } from "zod";

/** Rows per page a list may ask for; past it, the request is clamped. */
export const PAGE_SIZE_MAX = 100;

/**
 * The search params of every resource list, checked the same way by the API and the page's URL:
 * page, pageSize, sort (one of the resource's sortable fields), direction and the search text. A
 * bad value falls back to its default instead of failing, so a hand-edited URL still opens.
 */
export function listQuerySchema<const SortKey extends string>(
  sortKeys: readonly [SortKey, ...Array<SortKey>],
  defaultSort: SortKey,
) {
  return z.object({
    page: z.coerce.number().int().min(1).catch(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(PAGE_SIZE_MAX).catch(25).default(25),
    sort: z.enum(sortKeys).catch(defaultSort).default(defaultSort),
    direction: z.enum(["ascending", "descending"]).catch("descending").default("descending"),
    query: z.string().trim().max(200).catch("").default(""),
  });
}
