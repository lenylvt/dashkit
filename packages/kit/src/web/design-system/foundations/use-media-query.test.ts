// @vitest-environment happy-dom
import { renderHook } from "@testing-library/react";
import { expect, test } from "vite-plus/test";

import { useMediaQuery } from "./use-media-query";

test("reads the query against the window", () => {
  const wide = renderHook(() => useMediaQuery(`(min-width: ${window.innerWidth - 1}px)`));
  const narrow = renderHook(() => useMediaQuery(`(max-width: ${window.innerWidth - 1}px)`));

  expect(wide.result.current).toBe(true);
  expect(narrow.result.current).toBe(false);
});
