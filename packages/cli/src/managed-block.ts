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
