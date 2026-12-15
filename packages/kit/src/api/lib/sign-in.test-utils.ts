import { desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";

import { verification } from "@/shared/db/tables/auth";

import { sessionCookie } from "./test-env.test-utils";
import type { createTestEnv } from "./test-env.test-utils";

type TestEnv = Awaited<ReturnType<typeof createTestEnv>>;

/** Asks for a sign-in link, as the sign-in page does. */
export function requestSignInLink(testEnv: TestEnv, email: string) {
  return testEnv.request("/api/auth/sign-in/magic-link", {
    method: "POST",
    body: JSON.stringify({ email, callbackURL: "/" }),
  });
}

/**
 * The token of the latest link made for an email, read where Better Auth keeps it (D1): the test
 * stands in for the inbox, the link itself is the real one.
 */
export async function latestLinkToken(testEnv: TestEnv, email: string) {
  const rows = await drizzle(testEnv.env.DB)
    .select({ token: verification.identifier, value: verification.value })
    .from(verification)
    .orderBy(desc(verification.createdAt));
  // Stored as "magic-link:<token>"; the link carries the token alone.
  return rows.find((row) => row.value.includes(email))?.token.replace(/^magic-link:/, "");
}

/** Opens a sign-in link: on success the response sets the session cookie and redirects. */
export function openSignInLink(testEnv: TestEnv, token: string) {
  return testEnv.request(
    `/api/auth/magic-link/verify?${new URLSearchParams({ token, callbackURL: "/" })}`,
  );
}

/** Signs in through an emailed link, as a person would; the cookie for the next requests. */
export async function signIn(testEnv: TestEnv, email: string) {
  await requestSignInLink(testEnv, email);
  const token = await latestLinkToken(testEnv, email);
  if (token === undefined) {
    throw new Error(`No sign-in link was made for ${email}`);
  }
  return sessionCookie(await openSignInLink(testEnv, token));
}
