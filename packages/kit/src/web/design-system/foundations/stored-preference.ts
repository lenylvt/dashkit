import { useSyncExternalStore } from "react";

import { safeStorage } from "./safe-storage";

type StoredPreferenceOptions<Value extends string> = {
  /** Its name; stored as `dashkit:<key>`, so it never meets one of the app's own keys. */
  key: string;
  /** Every value it may hold; anything else in storage reads as the fallback. */
  values: ReadonlyArray<Value>;
  fallback: Value;
  /** Where it is kept: the page's guarded localStorage unless a test passes another. */
  storage?: Pick<typeof safeStorage, "read" | "write">;
};

/**
 * A choice the person makes once per device (theme, accent, page width, a collapsed sidebar):
 * kept in localStorage, shared with the other open tabs through the storage event, read in React
 * through its `use`, given a hook name first (`export const useAccent = accent.use`): the React
 * Compiler reads `accent.use()` as React's use(). Storage that is denied or full never stops the page: the fallback, or the value for
 * this session.
 */
export function createStoredPreference<Value extends string>({
  key,
  values,
  fallback,
  storage = safeStorage,
}: StoredPreferenceOptions<Value>) {
  const storageKey = `dashkit:${key}`;
  const listeners = new Set<() => void>();

  const read = () => {
    const stored = storage.read(storageKey);
    return values.find((value) => value === stored) ?? fallback;
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      for (const listener of listeners) {
        listener();
      }
    }
  };

  const subscribe = (onChange: () => void) => {
    if (listeners.size === 0) {
      window.addEventListener("storage", onStorage);
    }
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
      if (listeners.size === 0) {
        window.removeEventListener("storage", onStorage);
      }
    };
  };

  const set = (value: Value) => {
    storage.write(storageKey, value);
    for (const listener of listeners) {
      listener();
    }
  };

  const use = () => useSyncExternalStore(subscribe, read, () => fallback);

  return { values, read, set, subscribe, use };
}
