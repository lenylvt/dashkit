import { z } from "zod";

/** 768 dimensions: the Vectorize index must be created with this model's preset. */
export const EMBEDDING_MODEL = "@cf/baai/bge-base-en-v1.5";

/** A piece of text to find later by meaning; `id` is yours (`project:42`), reused to update it. */
export const searchDocumentSchema = z.object({
  id: z.string().min(1).max(64),
  text: z.string().min(1).max(4000),
  title: z.string().max(200).default(""),
});

export type SearchDocument = z.input<typeof searchDocumentSchema>;

const matchMetadataSchema = z.object({ title: z.string().default("") });
// The model answers at once for a batch this size; the queued (async) form would have no data.
const embeddingsSchema = z.object({ data: z.array(z.array(z.number())) });

async function embed(env: Env, texts: Array<string>) {
  const { data } = embeddingsSchema.parse(
    await env.AI.run(EMBEDDING_MODEL, { text: texts }, { gateway: { id: env.AI_GATEWAY } }),
  );
  if (data.length !== texts.length) {
    throw new Error("Workers AI returned no embedding for some texts");
  }
  return data;
}

/** Adds or replaces documents, 100 at a time (Workers AI's batch limit). */
export async function indexDocuments(env: Env, documents: ReadonlyArray<SearchDocument>) {
  const parsed = documents.map((document) => searchDocumentSchema.parse(document));
  for (let start = 0; start < parsed.length; start += 100) {
    const batch = parsed.slice(start, start + 100);
    const vectors = await embed(
      env,
      batch.map(({ text }) => text),
    );
    await env.VECTORS.upsert(
      batch.map(({ id, title }, index) => ({
        id,
        values: vectors[index] ?? [],
        metadata: { title },
      })),
    );
  }
}

export async function removeDocuments(env: Env, ids: Array<string>) {
  await env.VECTORS.deleteByIds(ids);
}

/** The documents closest in meaning to the query, best first, with a score from 0 to 1. */
export async function searchDocuments(env: Env, query: string, limit = 5) {
  const [vector] = await embed(env, [query]);
  const { matches } = await env.VECTORS.query(vector ?? [], {
    topK: limit,
    returnMetadata: "all",
  });
  return matches.map((match) => ({
    id: match.id,
    score: match.score,
    title: matchMetadataSchema.parse(match.metadata ?? {}).title,
  }));
}
