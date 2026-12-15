import type { ItemKind, Registry } from "../../registry/schema";
import { report } from "../report";

const SECTIONS: ReadonlyArray<[ItemKind, string]> = [
  ["addon", "Add-ons"],
  ["system", "Systems"],
  ["component", "Components"],
  ["hook", "Hooks"],
  ["generator", "Generators"],
];

/** Every item a project can add, by kind, with what it has; as JSON for agents and scripts. */
export function listItems(
  registry: Registry,
  installed: ReadonlyArray<string>,
  shouldPrintJson: boolean,
) {
  const items = registry.items.filter(({ isHidden, kind }) => !isHidden && kind !== "core");
  if (shouldPrintJson) {
    report(
      JSON.stringify(
        items.map(({ name, kind, title, description, items: needs }) => ({
          name,
          kind,
          title,
          description,
          needs,
          isInstalled: installed.includes(name),
        })),
        null,
        2,
      ),
    );
    return;
  }
  for (const [kind, heading] of SECTIONS) {
    report(`\n${heading}`);
    for (const item of items.filter((candidate) => candidate.kind === kind)) {
      const mark = installed.includes(item.name) ? "✓" : " ";
      report(`  ${mark} ${item.name.padEnd(20)} ${item.description.split(". ")[0] ?? ""}`);
    }
  }
  report("\nAdd one with: dashkit add <name>. Details: dashkit info <name>.");
}
