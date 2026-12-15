import type { PageWidth } from "@/web/design-system/foundations/page-width";
import type { SegmentedOption } from "@/web/design-system/primitives/segmented-control";

/** The page width choices, as the settings page and the command menu name them. */
export const PAGE_WIDTH_OPTIONS: ReadonlyArray<SegmentedOption<PageWidth>> = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];
