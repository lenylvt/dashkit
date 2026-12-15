import { z } from "zod";

/** The gallery's view state in the URL: the pages table's sort, filters and page. */
export const gallerySearchSchema = z.object({
  sort: z.enum(["name", "status", "owner", "updated"]).optional().catch(undefined),
  direction: z.enum(["ascending", "descending"]).optional().catch(undefined),
  query: z.string().optional().catch(undefined),
  status: z.enum(["published", "draft", "archived"]).optional().catch(undefined),
  page: z.number().int().min(1).optional().catch(undefined),
});

export type GallerySearch = z.infer<typeof gallerySearchSchema>;
