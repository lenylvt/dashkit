import { createStoredPreference } from "./stored-preference";

/**
 * How wide every page's content may grow. One choice for the whole app, so moving between pages
 * never changes where things sit. Phones always use the full width.
 */
export const PAGE_WIDTHS = ["small", "medium", "large"] as const;
export type PageWidth = (typeof PAGE_WIDTHS)[number];

const pageWidth = createStoredPreference<PageWidth>({
  key: "page-width",
  values: PAGE_WIDTHS,
  fallback: "small",
});

/** Saves the page width; every open page follows. */
export const setPageWidth = pageWidth.set;

/** The page width in use. */
export const usePageWidth = pageWidth.use;
