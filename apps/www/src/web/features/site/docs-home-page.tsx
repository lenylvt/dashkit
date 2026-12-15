import { Properties } from "@/web/design-system/molecules/properties";
import { StatCard } from "@/web/design-system/molecules/stat-card";
import { Card } from "@/web/design-system/primitives/card";
import { CodeBlock } from "@/web/design-system/primitives/code-block";
import { Link } from "@/web/design-system/primitives/link";

import { DocsPage, DocsSection } from "./docs-page";
import { SITE_CATALOG } from "./site-catalog";

const count = (kinds: ReadonlyArray<string>) =>
  SITE_CATALOG.filter(({ kind }) => kinds.includes(kind)).length;

const BUILT_IN = [
  {
    title: "Pages place themselves",
    description:
      "A route names its title, sidebar group, icon and shortcut; the sidebar, breadcrumb, tab title and ⌘K follow.",
  },
  {
    title: "One command menu",
    description:
      "⌘K reaches every page and the actions of the page you are on; G then a letter jumps to a page.",
  },
  {
    title: "Motion that explains",
    description:
      "Skeletons cross-fade into content, cards follow their height, icons and labels swap in place, all on three spring tiers that respect Reduce Motion.",
  },
  {
    title: "Forms and data",
    description:
      "Forms check the API’s own Zod schema; every change shows at the click and rolls back with Retry if the server says no.",
  },
  {
    title: "An API that mounts itself",
    description:
      "A folder under src/api/features is a route under /api, typed from the server to the page.",
  },
  {
    title: "Ready for Claude Code",
    description:
      "A strict CLAUDE.md, rules that load per area, hooks that lint each edit, and skills for the systems and for motion.",
  },
  {
    title: "Ready for Cloudflare",
    description:
      "A typed cloudflare.config.ts, D1, KV, R2 and Email named after the project, local copies in dev, and vp run deploy.",
  },
] as const;

/** The site's first page: what DashKit is, how to start, what every project has. */
export function DocsHomePage() {
  return (
    <DocsPage
      title="DashKit"
      description="A dashboard on Cloudflare that is ready from the first command: one design system, systems that do the repetitive work, and the add-ons you pick."
      isNested={false}
    >
      <DocsSection id="start" title="Start a project">
        <p className="text-body text-pretty text-secondary-foreground">
          It asks for a name, add-ons and components, then installs, migrates and hands you a
          project that passes its checks, tests and build.
        </p>
        <CodeBlock code="vp dlx dashkit init acme-admin" copyLabel="Copy command" />
        <CodeBlock code="cd acme-admin && vp dev" copyLabel="Copy command" />
      </DocsSection>
      <DocsSection id="built-in" title="What every project does by itself">
        <Card.Root>
          <Card.Panel>
            <Properties.Root>
              {BUILT_IN.map((system) => (
                <Properties.Item
                  key={system.title}
                  label={system.title}
                  value={system.description}
                />
              ))}
            </Properties.Root>
          </Card.Panel>
        </Card.Root>
      </DocsSection>
      <DocsSection id="add" title="Then add what you need">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard label="Components" value={count(["component", "hook"])} />
          <StatCard label="Add-ons" value={count(["addon"])} />
          <StatCard label="Systems and generators" value={count(["system", "generator"])} />
        </div>
        <p className="text-body text-pretty text-secondary-foreground">
          Each one comes with what it needs and nothing else: TanStack Virtual arrives with the
          table that uses it, the Cloudflare binding with the add-on that reads it.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link variant="more" to="/docs/addons">
            See the add-ons
          </Link>
          <Link variant="more" to="/docs/catalog">
            Browse the catalog
          </Link>
          <Link variant="more" to="/docs/components">
            Look at the components
          </Link>
        </div>
      </DocsSection>
    </DocsPage>
  );
}
