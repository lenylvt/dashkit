/** One entry of cloudflare.config.ts with the comment above it; `code` may span lines. */
export type ConfigEntry = { comment: string; code: string };

const SECTIONS = ["env", "triggers", "exports"] as const;
type Section = (typeof SECTIONS)[number];

/** How deep the brackets of a line leave us, strings ignored. */
function depthChange(line: string) {
  let change = 0;
  let quote = "";
  for (const character of line) {
    if (quote !== "") {
      quote = character === quote ? "" : quote;
    } else if (character === '"' || character === "'" || character === "`") {
      quote = character;
    } else if ("([{".includes(character)) {
      change += 1;
    } else if (")]}".includes(character)) {
      change -= 1;
    }
  }
  return change;
}

/** Lines of an entry, the first one's indent taken off every line. */
function dedent(lines: ReadonlyArray<string>) {
  const indent = /^\s*/.exec(lines[0] ?? "")?.[0].length ?? 0;
  return lines.map((line) => line.slice(Math.min(indent, /^\s*/.exec(line)?.[0].length ?? 0)));
}

/**
 * A trigger's name for add-on manifests: its type and what it listens to, without the project
 * prefix: `queue:jobs`, `scheduled:0 3 * * *`, `email:support@example.com`.
 */
export function triggerKey(code: string) {
  const type = /type: "([a-z]+)"/.exec(code)?.[1] ?? "unknown";
  const target =
    /name: "([^"]+)"/.exec(code)?.[1] ??
    /schedule: "([^"]+)"/.exec(code)?.[1] ??
    /addresses: \["([^"]+)"/.exec(code)?.[1] ??
    "";
  return `${type}:${target.replace(/^dashkit-/, "")}`;
}

/**
 * The commented entries of the Worker's `env` (bindings by name), `triggers` (by triggerKey) and
 * `exports` (classes by name). An entry runs until its brackets close.
 */
export function parseConfigSections(source: string) {
  const sections = new Map<Section, Map<string, ConfigEntry>>(
    SECTIONS.map((section) => [section, new Map()]),
  );
  let section: Section | undefined;
  let comment: Array<string> = [];
  let entry: Array<string> = [];
  let depth = 0;
  for (const line of source.split("\n")) {
    const opening = /^\s*(env|triggers|exports): [[{]$/.exec(line)?.[1];
    if (section === undefined) {
      section = SECTIONS.find((name) => name === opening);
      comment = [];
      continue;
    }
    if (entry.length === 0) {
      if (/^\s*[\]}],?$/.test(line)) {
        section = undefined;
        continue;
      }
      const commentLine = /^\s*\/\/ ?(.*)$/.exec(line)?.[1];
      if (commentLine !== undefined) {
        // The CLI's markers are not documentation.
        if (!commentLine.startsWith("dashkit:")) {
          comment.push(commentLine);
        }
        continue;
      }
      if (line.trim() === "") {
        comment = [];
        continue;
      }
    }
    entry.push(line);
    depth += depthChange(line);
    if (depth > 0) {
      continue;
    }
    const code = dedent(entry).join("\n").replace(/,$/, "");
    const key = section === "triggers" ? triggerKey(code) : /^(\w+): /.exec(code)?.[1];
    if (key !== undefined) {
      sections.get(section)?.set(key, {
        comment: comment.join("\n"),
        code: section === "triggers" ? code : code.slice(key.length + 2),
      });
    }
    comment = [];
    entry = [];
  }
  return {
    env: sections.get("env") ?? new Map<string, ConfigEntry>(),
    triggers: sections.get("triggers") ?? new Map<string, ConfigEntry>(),
    exports: sections.get("exports") ?? new Map<string, ConfigEntry>(),
  };
}
