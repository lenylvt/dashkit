import { Hono } from "hono";
import { z } from "zod";

import { limitWrites } from "@/api/lib/rate-limit";
import { requireUser } from "@/api/lib/session";
import type { SignedInEnv } from "@/api/lib/session";
import { validate } from "@/api/lib/validate";
import { FILE_LIMITS } from "@/shared/files";

import { deleteFile, readFile, storeFile } from "./service";

const ALLOWED_TYPES = new Set<string>(FILE_LIMITS.types);

const uploadSchema = z.object({
  file: z
    .instanceof(File, { message: 'Attach a file in the "file" field.' })
    .refine((file) => file.size > 0, "The file is empty.")
    .refine((file) => file.size <= FILE_LIMITS.maxBytes, "Files can be 10 MB at most.")
    .refine(
      (file) => ALLOWED_TYPES.has(file.type),
      "Upload an image (PNG, JPEG, WebP, GIF), a PDF, or a text or CSV file.",
    ),
});

/** The workspace's files in R2: anyone signed in uploads and reads; the uploader or an admin deletes. */
export const routes = new Hono<SignedInEnv>()
  .use(requireUser)
  .use(limitWrites<SignedInEnv>((c) => c.get("user").id))
  .post("/", validate("form", uploadSchema), async (c) =>
    c.json(await storeFile(c.env.FILES, c.req.valid("form").file, c.get("user").id), 201),
  )
  .get("/:id", async (c) => {
    const { body, headers } = await readFile(c.env.FILES, c.req.param("id"));
    return c.body(body, 200, headers);
  })
  .delete("/:id", async (c) => {
    await deleteFile(c.env.FILES, c.req.param("id"), c.get("user"));
    return c.body(null, 204);
  });
