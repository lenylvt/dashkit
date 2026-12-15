import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

export const STATE_FILE = "dashkit.json";

/**
 * dashkit.json: what the CLI installed and the hash of each file as it wrote it, so it can tell a
 * file you changed (kept) from one it may update.
 */
export const projectStateSchema = z.object({
  version: z.literal(1),
  name: z.string(),
  title: z.string(),
  /** Where items come from when not the registry bundled with the CLI. */
  registry: z.string().optional(),
  items: z.array(z.string()),
  files: z.record(z.string(), z.string()),
});
export type ProjectState = z.infer<typeof projectStateSchema>;

export const hashContent = (content: string) => createHash("sha256").update(content).digest("hex");

/** The project's state, or an error that says how to start one. */
export function readProjectState(projectDir: string) {
  const path = join(projectDir, STATE_FILE);
  if (!existsSync(path)) {
    throw new Error(
      `No ${STATE_FILE} here: run dashkit in a DashKit project, or start one with dashkit init.`,
    );
  }
  return projectStateSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

export function writeProjectState(projectDir: string, state: ProjectState) {
  const files = Object.fromEntries(
    Object.entries(state.files).toSorted(([first], [second]) => first.localeCompare(second)),
  );
  writeFileSync(join(projectDir, STATE_FILE), `${JSON.stringify({ ...state, files }, null, 2)}\n`);
}
