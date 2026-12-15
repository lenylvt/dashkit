/** A command line speaks on stdout; errors go to stderr from the entry point. */
export function report(text: string) {
  process.stdout.write(`${text}\n`);
}
