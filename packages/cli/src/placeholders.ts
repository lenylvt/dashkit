/** What the template's `{{…}}` tokens become in one project. */
export type Placeholders = { name: string; title: string; vite: string; cli: string };

/**
 * Fills the exact tokens only: JSX's `style={{ … }}` and other braces stay as they are.
 */
export function fillPlaceholders(content: string, placeholders: Placeholders) {
  return content
    .replaceAll("{{name}}", placeholders.name)
    .replaceAll("{{title}}", placeholders.title)
    .replaceAll("{{vite}}", placeholders.vite)
    .replaceAll("{{cli}}", placeholders.cli);
}

const KEBAB = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/** A project name: kebab-case, so it works as a folder, a package and a Worker name. */
export function parseProjectName(name: string) {
  if (!KEBAB.test(name) || name.length > 54) {
    throw new Error(
      `"${name}" can't name a project: use lowercase words joined by hyphens, such as acme-admin.`,
    );
  }
  return name;
}

/** "acme-admin" → "Acme admin": the product's name until you change it in src/web/app/dashkit.ts. */
export function titleFromName(name: string) {
  const words = name.replaceAll("-", " ");
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}
