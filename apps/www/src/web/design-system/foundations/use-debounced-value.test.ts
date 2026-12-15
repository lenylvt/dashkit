// @vitest-environment happy-dom
import { renderHook, waitFor } from "@testing-library/react";
import { expect, test } from "vite-plus/test";

import { useDebouncedValue } from "./use-debounced-value";

test("keeps the previous value until the new one has settled", async () => {
  const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 20), {
    initialProps: { value: "inv" },
  });

  rerender({ value: "invoice" });

  expect(result.current).toBe("inv");
  await waitFor(() => expect(result.current).toBe("invoice"));
});

test("only the last of quick changes comes through", async () => {
  const seen: Array<string> = [];
  const { rerender } = renderHook(
    ({ value }) => {
      const debounced = useDebouncedValue(value, 20);
      if (seen.at(-1) !== debounced) {
        seen.push(debounced);
      }
      return debounced;
    },
    { initialProps: { value: "a" } },
  );

  rerender({ value: "ab" });
  rerender({ value: "abc" });

  await waitFor(() => expect(seen).toEqual(["a", "abc"]));
});
