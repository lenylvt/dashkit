import { useEffect, useEffectEvent, useState } from "react";

import { useDebouncedValue } from "@/web/design-system/foundations/use-debounced-value";

/**
 * A search field whose text lives in the URL: typing shows at once, the URL (and the fetch it
 * drives) follows once typing pauses. When the URL changes on its own (a filter chip removed,
 * Back), the field follows it. Returns [text, setText] for FilterBar's search.
 */
export function useSearchText(value: string, onCommit: (text: string) => void) {
  const [draft, setDraft] = useState(value);
  const [seenValue, setSeenValue] = useState(value);
  const debounced = useDebouncedValue(draft);

  if (value !== seenValue) {
    setSeenValue(value);
    // The URL caught up with the typing: keep what was typed since.
    if (value !== debounced) {
      setDraft(value);
    }
  }

  const commit = useEffectEvent((text: string) => {
    if (text !== value) {
      onCommit(text);
    }
  });
  useEffect(() => commit(debounced), [debounced]);

  return [draft, setDraft] as const;
}
