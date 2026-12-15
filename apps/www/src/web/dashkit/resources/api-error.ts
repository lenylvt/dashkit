import { z } from "zod";

// The one error shape of the API (app.onError in src/api/index.ts).
const errorBodySchema = z.object({ error: z.object({ code: z.number(), message: z.string() }) });

/** A failed API call: its HTTP status and the message the API wrote for people. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Turns a failed response into an ApiError, whatever its body holds. */
// Takes any response with a status and a body: a fetch Response or a Hono client one.
export async function toApiError<Body>(response: { status: number; json: () => Promise<Body> }) {
  const body: unknown = await response.json().catch(() => null);
  const parsed = errorBodySchema.safeParse(body);
  return new ApiError(
    response.status,
    parsed.success ? parsed.data.error.message : "The server didn’t answer as expected. Try again.",
  );
}

/** What to tell people about any error: the API's message, or a generic one for the network. */
export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : "Check your connection, then try again.";
}
