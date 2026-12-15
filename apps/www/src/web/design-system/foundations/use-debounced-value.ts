import { useEffect, useState } from "react";

/**
 * The value once it has stopped changing for delayMs: a search field queries the server when
 * typing pauses, not on every key.
 */
export function useDebouncedValue<T>(value: T, delayMs = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
