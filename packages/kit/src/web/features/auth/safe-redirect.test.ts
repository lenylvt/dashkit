import { expect, test } from "vite-plus/test";

import { signInSearchSchema } from "./safe-redirect";

const redirectOf = (redirect: unknown) => signInSearchSchema.parse({ redirect }).redirect;

test("keeps a path on this site, with its search and hash", () => {
  expect(redirectOf("/invoices?status=paid#top")).toBe("/invoices?status=paid#top");
});

test("drops anything that leaves the site", () => {
  expect(redirectOf("https://evil.example")).toBeUndefined();
  expect(redirectOf("//evil.example")).toBeUndefined();
  expect(redirectOf(String.raw`/\evil.example`)).toBeUndefined();
  expect(redirectOf("javascript:alert(1)")).toBeUndefined();
  expect(redirectOf(42)).toBeUndefined();
});
