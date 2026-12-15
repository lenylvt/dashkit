import { toApiError } from "./api-error";

type JsonResponse<Body> = { ok: boolean; status: number; json: () => Promise<Body> };

/**
 * The body of a Hono client call, typed by its route, or an ApiError carrying the API's message:
 * `readResponse(api.api.projects.$get({ query }))`.
 */
export async function readResponse<Body>(request: Promise<JsonResponse<Body>>) {
  const response = await request;
  if (!response.ok) {
    throw await toApiError(response);
  }
  return response.json();
}

/** For a call answered with no body (204): resolves once it succeeded. */
export async function expectSuccess<Body>(request: Promise<JsonResponse<Body>>) {
  const response = await request;
  if (!response.ok) {
    throw await toApiError(response);
  }
}
