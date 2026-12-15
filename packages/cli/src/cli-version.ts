// Node's JSON modules have only a default export.
import packageJson from "../package.json" with { type: "json" };

/**
 * What a project's package.json asks for to keep this CLI installed, so `vpx dashkit add` runs the
 * version that created it. Published as dashkit-cli: the bare "dashkit" name on npm belongs to
 * someone else.
 */
export const CLI_DEPENDENCY = `^${packageJson.version}`;
