import { expect, test } from "vite-plus/test";

import { dateToPlainDate, plainDateToDate } from "./plain-date";

test("a plain date survives the round trip through a local date", () => {
  for (const value of ["2026-01-01", "2026-03-29", "2026-10-25", "2024-02-29", "2026-12-31"]) {
    expect(dateToPlainDate(plainDateToDate(value))).toBe(value);
  }
});
