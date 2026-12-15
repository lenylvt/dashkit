import { z } from "zod";

/** GET /api/semantic-search?q=…&limit=…: what to look for, in plain words. */
export const semanticSearchQuerySchema = z.object({
  q: z.string().trim().min(2).max(500),
  limit: z.coerce.number().int().min(1).max(20).default(5),
});
