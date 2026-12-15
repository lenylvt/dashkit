import { z } from "zod";

/**
 * Where to go after signing in: a path on this site only. "//evil.example" or a full URL would
 * send the person elsewhere with a fresh session (an open redirect), so they fall back to home.
 */
export const safeRedirectSchema = z
  .string()
  .refine((path) => path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\"))
  .optional()
  .catch(undefined);

/** The search params of the sign-in page: where to go next, and why a link sent them back. */
export const signInSearchSchema = z.object({
  redirect: safeRedirectSchema,
  error: z.string().max(64).optional().catch(undefined),
});
