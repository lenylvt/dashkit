const markerPattern = (block: string, edge: "start" | "end") =>
  new RegExp(`^([ \\t]*)(?://|#|<!--) dashkit:${block}:${edge}.*$`, "m");

/** Whether a file still has a block's start and end markers, in that order. */
export function hasManagedBlock(source: string, block: string) {
  const start = markerPattern(block, "start").exec(source);
  const end = markerPattern(block, "end").exec(source);
  return start !== null && end !== null && end.index > start.index;
}

/**
 * Replaces the lines between a block's start and end markers, keeping the markers and their
 * indentation. The CLI owns only these blocks in files it shares with you.
 */
export function replaceManagedBlock(source: string, block: string, lines: ReadonlyArray<string>) {
  const start = new RegExp(`^([ \\t]*)(?://|#|<!--) dashkit:${block}:start.*$`, "m");
  const end = new RegExp(`^[ \\t]*(?://|#|<!--) dashkit:${block}:end.*$`, "m");
  const startMatch = start.exec(source);
  const endMatch = end.exec(source);
  if (startMatch === null || endMatch === null || endMatch.index < startMatch.index) {
    throw new Error(
      `The "dashkit:${block}" markers are missing: put them back to let dashkit edit this file.`,
    );
  }
  const indent = startMatch[1] ?? "";
  const startEnd = startMatch.index + startMatch[0].length;
  const body = lines.map((line) => (line === "" ? "" : `${indent}${line}`)).join("\n");
  return `${source.slice(0, startEnd)}\n${body === "" ? "" : `${body}\n`}${source.slice(endMatch.index)}`;
}
