import { expect, test } from "vite-plus/test";

import { replaceManagedBlock } from "./managed-block";

const config = `env: {
      APP_NAME: "x",
      // dashkit:bindings:start (written by dashkit add)
      OLD: 1,
      // dashkit:bindings:end
    },`;

test("replaces only what is between the markers, at their indentation", () => {
  expect(replaceManagedBlock(config, "bindings", ["// A comment", "DB: bindings.d1(),"]))
    .toBe(`env: {
      APP_NAME: "x",
      // dashkit:bindings:start (written by dashkit add)
      // A comment
      DB: bindings.d1(),
      // dashkit:bindings:end
    },`);
});

test("empties a block", () => {
  expect(replaceManagedBlock(config, "bindings", [])).not.toContain("OLD");
});

test("works with # and HTML comment markers", () => {
  expect(replaceManagedBlock("# dashkit:env:start\n# dashkit:env:end\n", "env", ["A="])).toBe(
    "# dashkit:env:start\nA=\n# dashkit:env:end\n",
  );
  expect(
    replaceManagedBlock(
      "<!-- dashkit:installed:start -->\n<!-- dashkit:installed:end -->",
      "installed",
      ["- db"],
    ),
  ).toBe("<!-- dashkit:installed:start -->\n- db\n<!-- dashkit:installed:end -->");
});

test("refuses a file whose markers were removed", () => {
  expect(() => replaceManagedBlock("env: {}", "bindings", [])).toThrow(/markers are missing/);
});
