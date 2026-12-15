import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Runs a project command where the person sees its output; a failure throws with the command named. */
export function runInProject(projectDir: string, command: string, args: ReadonlyArray<string>) {
  try {
    execFileSync(command, args, { cwd: projectDir, stdio: "inherit" });
  } catch {
    throw new Error(
      `"${[command, ...args].join(" ")}" failed in ${projectDir}: fix what it printed, then run it again.`,
    );
  }
}

/** Whether the project defines tables, so drizzle-kit has a migration to write. */
export function hasTables(projectDir: string) {
  const tables = join(projectDir, "src/shared/db/tables");
  return existsSync(tables) && readdirSync(tables).some((name) => name.endsWith(".ts"));
}
