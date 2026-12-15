import { useSyncExternalStore } from "react";

type StoredPreferenceOptions<Value extends string> = {
  /** The localStorage key. */
  key: string;
  /** Every value it may hold; anything else in storage reads as the fallback. */
  values: ReadonlyArray<Value>;
  fallback: Value;
};

/**
 * A choice the person makes once per device (accent, page width): kept in localStorage, shared
 * with the other open tabs through the storage event, read in React with use().
 */
export function createStoredPreference<Value extends string>({
  key,
  values,
  fallback,
}: StoredPreferenceOptions<Value>) {
  const listeners = new Set<() => void>();

  const read = () => {
    const stored = localStorage.getItem(key);
    return values.find((value) => value === stored) ?? fallback;
  };

  const subscribe = (onChange: () => void) => {
    window.addEventListener("storage", onChange);
    listeners.add(onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      listeners.delete(onChange);
    };
  };

  const set = (value: Value) => {
    localStorage.setItem(key, value);
    for (const listener of listeners) {
      listener();
    }
  };

  const use = () => useSyncExternalStore(subscribe, read, () => fallback);

  return { values, read, set, subscribe, use };
}
