import { useSyncExternalStore } from "react";
import type { z } from "zod";

import { safeStorage } from "./safe-storage";

// Same-tab writes: the storage event only reaches the other tabs.
const listenersByKey = new Map<string, Set<() => void>>();

function subscribe(key: string, onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) {
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  const listeners = listenersByKey.get(key) ?? new Set();
  listeners.add(onChange);
  listenersByKey.set(key, listeners);
  return () => {
    window.removeEventListener("storage", onStorage);
    listeners.delete(onChange);
  };
}

function notify(key: string) {
  for (const listener of listenersByKey.get(key) ?? []) {
    listener();
  }
}

function parse<Schema extends z.ZodType>(raw: string | null, schema: Schema) {
  if (raw === null) {
    return undefined;
  }
  try {
    const json: unknown = JSON.parse(raw);
    const result = schema.safeParse(json);
    return result.success ? result.data : undefined;
  } catch {
    // Written by an older version or by hand: treated as absent rather than crashing the page.
    return undefined;
  }
}

/**
 * A value kept in localStorage across reloads (guarded: denied storage reads as absent), checked with its Zod schema on every read: a missing,
 * stale or edited entry gives the fallback instead of a crash. Every component and tab using the
 * key sees the same value.
 */
export function useLocalStorage<Schema extends z.ZodType>(
  key: string,
  schema: Schema,
  fallback: z.output<Schema>,
) {
  const raw = useSyncExternalStore(
    (onChange) => subscribe(key, onChange),
    () => safeStorage.read(key),
    () => null,
  );

  // The React Compiler keeps this the same object until the stored text or the schema changes.
  const value = parse(raw, schema) ?? fallback;

  const setValue = (next: z.output<Schema>) => {
    safeStorage.write(key, JSON.stringify(next));
    notify(key);
  };

  const remove = () => {
    safeStorage.write(key, null);
    notify(key);
  };

  return [value, setValue, remove] as const;
}
