import { expect, test } from "vite-plus/test";

import { mergeProjectLines, projectDesignSystemIndex } from "./design-system-index";

const index = [
  "# Design system index",
  "",
  "- base.css: defaults. `@/web/design-system/foundations/`",
  "- Button: acts. `@/web/design-system/primitives/button`",
  "- DataTable: records. `@/web/design-system/molecules/data-table`",
].join("\n");

test("keeps headings, folder lines and the lines of installed files", () => {
  const files = new Set(["src/web/design-system/primitives/button.tsx"]);

  expect(projectDesignSystemIndex(index, files)).toBe(
    [
      "# Design system index",
      "",
      "- base.css: defaults. `@/web/design-system/foundations/`",
      "- Button: acts. `@/web/design-system/primitives/button`",
    ].join("\n"),
  );
});

test("keeps the project's own lines in their section when the index is written again", () => {
  const full =
    "# Index\n\n## Primitives\n\n- Button: acts. `b`\n\n## Molecules\n\n- Table: rows. `t`\n";
  const existing =
    "# Index\n\n## Primitives\n\n- Button: acts. `b`\n- Gauge: ours. `g`\n\n## Molecules\n";

  expect(mergeProjectLines(full, existing, full)).toBe(
    "# Index\n\n## Primitives\n\n- Button: acts. `b`\n- Gauge: ours. `g`\n\n## Molecules\n\n- Table: rows. `t`\n",
  );
});
