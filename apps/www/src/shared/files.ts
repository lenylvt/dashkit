import { z } from "zod";

/** What an upload may be: 10 MB at most, of a type a browser shows safely (no SVG: it runs scripts). */
export const FILE_LIMITS = {
  maxBytes: 10 * 1024 * 1024,
  types: [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
    "application/pdf",
    "text/plain",
    "text/csv",
  ],
} as const;

/** A stored file, as the API returns it. */
export const storedFileSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  size: z.number(),
  uploadedAt: z.iso.datetime(),
});
export type StoredFile = z.infer<typeof storedFileSchema>;
