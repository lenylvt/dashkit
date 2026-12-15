// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { z } from "zod";

import { useLocalStorage } from "./use-local-storage";

const KEY = "table.preferences";
const schema = z.object({ pageSize: z.number() });
const FALLBACK = { pageSize: 25 };

afterEach(() => localStorage.clear());

test("gives the fallback until something is stored", () => {
  const { result } = renderHook(() => useLocalStorage(KEY, schema, FALLBACK));

  expect(result.current[0]).toEqual(FALLBACK);
});

test("stores a value every reader of the key sees, and keeps it across a remount", () => {
  const first = renderHook(() => useLocalStorage(KEY, schema, FALLBACK));
  const second = renderHook(() => useLocalStorage(KEY, schema, FALLBACK));

  act(() => first.result.current[1]({ pageSize: 50 }));

  expect(second.result.current[0]).toEqual({ pageSize: 50 });
  first.unmount();
  const again = renderHook(() => useLocalStorage(KEY, schema, FALLBACK));
  expect(again.result.current[0]).toEqual({ pageSize: 50 });
});

test("falls back when the stored entry no longer fits the schema", () => {
  localStorage.setItem(KEY, JSON.stringify({ pageSize: "many" }));

  const { result } = renderHook(() => useLocalStorage(KEY, schema, FALLBACK));

  expect(result.current[0]).toEqual(FALLBACK);
});

test("falls back when the stored text is not JSON", () => {
  localStorage.setItem(KEY, "{oops");

  const { result } = renderHook(() => useLocalStorage(KEY, schema, FALLBACK));

  expect(result.current[0]).toEqual(FALLBACK);
});

test("remove goes back to the fallback", () => {
  const { result } = renderHook(() => useLocalStorage(KEY, schema, FALLBACK));

  act(() => result.current[1]({ pageSize: 100 }));
  act(() => result.current[2]());

  expect(result.current[0]).toEqual(FALLBACK);
  expect(localStorage.getItem(KEY)).toBeNull();
});
