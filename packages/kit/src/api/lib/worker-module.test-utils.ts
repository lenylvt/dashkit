import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "vite";

// Tests run from the project root, as the migrations folder assumes too.
const SOURCE = resolve("src");

/**
 * The classes a file exports (a Durable Object, a Workflow), bundled into one ES module that
 * workerd can run, so a test drives the real class through Miniflare.
 */
export async function bundleWorkerModule(classesFile: string) {
  const directory = mkdtempSync(join(tmpdir(), "dashkit-worker-"));
  const entry = join(directory, "entry.ts");
  writeFileSync(
    entry,
    [
      `export * from ${JSON.stringify(join(SOURCE, classesFile))};`,
      "export default { fetch: () => new Response(null, { status: 404 }) };",
    ].join("\n"),
  );
  try {
    const result = await build({
      configFile: false,
      logLevel: "silent",
      resolve: { alias: { "@": SOURCE }, conditions: ["workerd", "worker", "browser"] },
      ssr: { noExternal: true, target: "webworker" },
      build: {
        ssr: entry,
        write: false,
        minify: false,
        rolldownOptions: { external: [/^cloudflare:/], output: { codeSplitting: false } },
      },
    });
    const outputs = Array.isArray(result) ? result : [result];
    for (const output of outputs) {
      if ("output" in output) {
        const [chunk] = output.output;
        if (chunk !== undefined && chunk.type === "chunk") {
          return chunk.code;
        }
      }
    }
    throw new Error(`Bundling ${classesFile} gave no code`);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
