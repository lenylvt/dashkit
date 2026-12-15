/** A page of the example workspace, for the table and list demos. */
export type ExamplePage = {
  id: string;
  name: string;
  status: "published" | "draft" | "archived";
  owner: string;
  updatedAt: Date;
};

const NAMES = [
  "Pricing",
  "Onboarding",
  "Roadmap",
  "Launch plan",
  "Release notes",
  "Hiring",
  "Brand guide",
  "Changelog",
];
const OWNERS = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson"];
const STATUSES = ["published", "draft", "archived"] as const;
const DAY_MS = 86_400_000;
// A fixed day, so the demo renders the same dates on every load.
const LATEST = Date.UTC(2026, 11, 1);

/** The same pages on every call: deterministic, so sorting and screenshots stay stable. */
export function examplePages(count: number): Array<ExamplePage> {
  return Array.from({ length: count }, (_, index) => ({
    id: `page-${index + 1}`,
    name: `${NAMES[index % NAMES.length] ?? "Page"} ${Math.floor(index / NAMES.length) + 1}`,
    status: STATUSES[index % STATUSES.length] ?? "draft",
    owner: OWNERS[(index * 7) % OWNERS.length] ?? "Ada Lovelace",
    updatedAt: new Date(LATEST - ((index * 37) % 90) * DAY_MS),
  }));
}
