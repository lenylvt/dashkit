import { z } from "zod";

/** The catalog's view in the URL: what is searched and which kind is shown. */
export const catalogSearchSchema = z.object({
  query: z.string().optional().catch(undefined),
  kind: z.enum(["component", "hook", "system", "addon", "generator"]).optional().catch(undefined),
});

export type CatalogSearch = z.infer<typeof catalogSearchSchema>;
