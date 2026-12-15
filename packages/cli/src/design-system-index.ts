const MODULE_PATH = /`@\/(web\/design-system\/[^`]+)`/g;
const EXTENSIONS = ["", ".ts", ".tsx", ".css"];

const isEntry = (line: string) => line.startsWith("- ");

/**
 * Keeps the lines a project added to its INDEX.md (its own components), each at the end of the
 * section it was in, when the CLI writes the index again.
 */
export function mergeProjectLines(generated: string, existing: string, fullIndex: string) {
  const known = new Set(fullIndex.split("\n").filter(isEntry));
  const added = new Map<string, Array<string>>();
  let heading = "";
  for (const line of existing.split("\n")) {
    if (line.startsWith("#")) {
      heading = line;
    } else if (isEntry(line) && !known.has(line)) {
      added.set(heading, [...(added.get(heading) ?? []), line]);
    }
  }
  const lines = generated.split("\n");
  const merged: Array<string> = [];
  const flush = (section: string) => {
    const extra = added.get(section);
    if (extra === undefined) {
      return;
    }
    while (merged.at(-1) === "") {
      merged.pop();
    }
    merged.push(...extra, "");
    added.delete(section);
  };
  heading = "";
  for (const line of lines) {
    if (line.startsWith("#")) {
      flush(heading);
      heading = line;
    }
    merged.push(line);
  }
  flush(heading);
  for (const [section, extra] of added) {
    merged.push(section, "", ...extra, "");
  }
  return merged.join("\n");
}

/** Whether an index entry's design-system files are all in the project; a folder or no file counts. */
function hasEntryFiles(line: string, projectFiles: ReadonlySet<string>) {
  const modules = [...line.matchAll(MODULE_PATH)].flatMap((match) => match[1] ?? []);
  return modules
    .filter((module) => !module.endsWith("/"))
    .every((module) =>
      EXTENSIONS.some((extension) => projectFiles.has(`src/${module}${extension}`)),
    );
}

/**
 * The project's INDEX.md: the full index with only the lines of the design-system files it has.
 * A line naming a folder, or no file, stays. A section (`## `) whose every entry is gone goes too,
 * so an add-on that is not installed leaves no empty heading behind.
 */
export function projectDesignSystemIndex(fullIndex: string, projectFiles: ReadonlySet<string>) {
  const sections: Array<Array<string>> = [[]];
  for (const line of fullIndex.split("\n")) {
    if (line.startsWith("## ")) {
      sections.push([]);
    }
    sections.at(-1)?.push(line);
  }
  return sections
    .flatMap((section) => {
      const kept = section.filter((line) => !isEntry(line) || hasEntryFiles(line, projectFiles));
      const hadEntries = section.some(isEntry);
      return hadEntries && !kept.some(isEntry) ? [] : kept;
    })
    .join("\n");
}
