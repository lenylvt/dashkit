import { expect, test } from "vite-plus/test";

import { ownTitle, pageTitle } from "./page-title";

test("a page's own title survives its document title, separators included", () => {
  for (const title of ["Invoices", "Q4 · Planning", "  "]) {
    expect(ownTitle(pageTitle(title, "DashKit"))).toBe(title);
  }
  expect(pageTitle(undefined, "DashKit")).toBe("DashKit");
});
