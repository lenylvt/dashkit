import { expect, test } from "vite-plus/test";

import { signInError } from "./sign-in-error";

test("says nothing when no link came back", () => {
  expect(signInError(undefined, "Acme")).toBeUndefined();
});

test("tells someone without access to ask for an invitation", () => {
  expect(signInError("ACCESS_DENIED", "Acme")?.title).toBe("This email has no access to Acme yet");
});

test("treats every other code as a used or expired link", () => {
  expect(signInError("EXPIRED_TOKEN", "Acme")?.title).toBe("That sign-in link no longer works");
  expect(signInError("anything", "Acme")?.title).toBe("That sign-in link no longer works");
});
