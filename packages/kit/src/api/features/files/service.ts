import { HTTPException } from "hono/http-exception";

import type { StoredFile } from "@/shared/files";

// Shown in the browser; everything else downloads, so a file can't pose as a page of this site.
const INLINE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

/** Stores an upload in R2 under a random id, with who sent it and its name in its metadata. */
export async function storeFile(bucket: R2Bucket, file: File, uploadedBy: string) {
  const id = crypto.randomUUID();
  const uploadedAt = new Date().toISOString();
  // The File itself, not its stream: R2 needs to know the length up front.
  await bucket.put(id, file, {
    httpMetadata: { contentType: file.type },
    customMetadata: { name: file.name, uploadedBy, uploadedAt },
  });
  return { id, name: file.name, type: file.type, size: file.size, uploadedAt } satisfies StoredFile;
}

/** The file's bytes and the headers that serve them safely, or 404. */
export async function readFile(bucket: R2Bucket, id: string) {
  const object = await bucket.get(id);
  if (object === null) {
    throw new HTTPException(404, { message: "No such file." });
  }
  const type = object.httpMetadata?.contentType ?? "application/octet-stream";
  const name = object.customMetadata?.name ?? id;
  const disposition = INLINE_TYPES.has(type) ? "inline" : "attachment";
  return {
    body: object.body,
    headers: {
      "content-type": type,
      "content-length": String(object.size),
      // RFC 5987: any name, in any script, without breaking the header.
      "content-disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(name)}`,
      "cache-control": "private, max-age=3600",
      etag: object.httpEtag,
    },
  };
}

/** Deletes a file: whoever uploaded it, or an admin. */
export async function deleteFile(
  bucket: R2Bucket,
  id: string,
  person: { id: string; role?: string | null },
) {
  const object = await bucket.head(id);
  if (object === null) {
    throw new HTTPException(404, { message: "No such file." });
  }
  if (object.customMetadata?.uploadedBy !== person.id && person.role !== "admin") {
    throw new HTTPException(403, {
      message: "Only whoever uploaded this file, or an admin, can delete it.",
    });
  }
  await bucket.delete(id);
}
