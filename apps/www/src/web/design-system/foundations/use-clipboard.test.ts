// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vite-plus/test";

import { useClipboard } from "./use-clipboard";

test("puts the text on the clipboard and says it did", async () => {
  const { result } = renderHook(() => useClipboard());

  let isDone = false;
  await act(async () => {
    isDone = await result.current.copy("INV-1042");
  });

  expect(isDone).toBe(true);
  expect(result.current.isCopied).toBe(true);
  expect(await navigator.clipboard.readText()).toBe("INV-1042");
});
