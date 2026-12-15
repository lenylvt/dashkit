/**
 * localStorage that never breaks the page. A browser can deny storage (private mode, blocked
 * cookies, a sandboxed iframe) or refuse a write (quota): reads then give null, and a write is kept
 * for this session in memory, so the choice still applies until the page reloads.
 */
export function createSafeStorage(getStorage: () => Storage) {
  const session = new Map<string, string | null>();

  const read = (key: string) => {
    if (session.has(key)) {
      return session.get(key) ?? null;
    }
    try {
      return getStorage().getItem(key);
    } catch {
      return null;
    }
  };

  const write = (key: string, value: string | null) => {
    try {
      if (value === null) {
        getStorage().removeItem(key);
      } else {
        getStorage().setItem(key, value);
      }
      session.delete(key);
    } catch {
      session.set(key, value);
    }
  };

  return { read, write };
}

/** The page's localStorage, guarded. */
export const safeStorage = createSafeStorage(() => window.localStorage);
