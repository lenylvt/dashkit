// @vitest-environment happy-dom
import { expect, test } from "vite-plus/test";

import { createSafeStorage } from "./safe-storage";
import { createStoredPreference } from "./stored-preference";

const denied = () => {
  throw new DOMException("The operation is insecure.", "SecurityError");
};

/** A storage that reads but refuses every write, as a full quota does. */
const full = () => {
  const items = new Map<string, string>([["dashkit:accent", "teal"]]);
  return {
    length: items.size,
    clear: () => items.clear(),
    key: () => null,
    getItem: (key: string) => items.get(key) ?? null,
    removeItem: (key: string) => void items.delete(key),
    setItem: () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    },
  };
};

test("reads the fallback when the browser denies storage", () => {
  const accent = createStoredPreference({
    key: "accent",
    values: ["blue", "teal"],
    fallback: "blue",
    storage: createSafeStorage(denied),
  });

  expect(accent.read()).toBe("blue");
});

test("keeps a choice for the session when storage refuses the write", () => {
  const accent = createStoredPreference({
    key: "accent",
    values: ["blue", "teal", "rose"],
    fallback: "blue",
    storage: createSafeStorage(full),
  });
  let changes = 0;
  accent.subscribe(() => {
    changes += 1;
  });

  expect(accent.read()).toBe("teal");
  accent.set("rose");

  expect(accent.read()).toBe("rose");
  expect(changes).toBe(1);
});

test("stores under a dashkit: key, apart from the app's own", () => {
  localStorage.setItem("accent", "teal");
  const accent = createStoredPreference({
    key: "accent",
    values: ["blue", "teal"],
    fallback: "blue",
  });

  expect(accent.read()).toBe("blue");
  accent.set("teal");

  expect(localStorage.getItem("dashkit:accent")).toBe("teal");
  localStorage.clear();
});
