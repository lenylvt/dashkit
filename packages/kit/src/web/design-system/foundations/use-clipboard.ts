import { useEffect, useState } from "react";

// Long enough to read the check, short enough to copy again right after.
const CONFIRMATION_MS = 1500;

/**
 * Copies text and remembers it did for a moment, so the control can confirm in place. copy resolves
 * false when the browser blocks the clipboard: say so and offer a retry.
 */
export function useClipboard() {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) {
      return;
    }
    const timer = setTimeout(() => setIsCopied(false), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      return true;
    } catch {
      return false;
    }
  };

  return { copy, isCopied };
}
