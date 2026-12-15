import { Properties } from "@/web/design-system/molecules/properties";
import { Card } from "@/web/design-system/primitives/card";
import { CodeBlock } from "@/web/design-system/primitives/code-block";

import { DocsPage } from "./docs-page";
import { SITE_CATALOG, addCommand } from "./site-catalog";

const listOrNone = (values: ReadonlyArray<string>) =>
  values.length === 0 ? "None" : values.join(", ");

const ADDONS = SITE_CATALOG.filter(({ kind }) => kind === "addon" || kind === "generator");

/** Every add-on: what it does, what it needs from Cloudflare, what it brings with it. */
export function AddonsPage() {
  return (
    <DocsPage
      title="Add-ons"
      description="Server capabilities wired to Cloudflare. Each one adds its bindings, triggers and classes to cloudflare.config.ts, its secrets to .dev.vars and a note to CLAUDE.md."
    >
      {ADDONS.map((addon) => (
        <section key={addon.name} aria-labelledby={`${addon.name}-title`}>
          <Card.Root>
            <Card.Panel className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 id={`${addon.name}-title`} className="text-title font-semibold text-balance">
                  {addon.title}
                </h2>
                <p className="text-body text-pretty text-secondary-foreground">
                  {addon.description}
                </p>
              </div>
              <Properties.Root>
                <Properties.Item label="Also installs" value={listOrNone(addon.needs)} />
                <Properties.Item label="Cloudflare bindings" value={listOrNone(addon.bindings)} />
                <Properties.Item label="Secrets" value={listOrNone(addon.secrets)} />
                <Properties.Item label="Worker events" value={listOrNone(addon.events)} />
              </Properties.Root>
              <CodeBlock
                code={addCommand(addon)}
                copyLabel={`Copy the command that adds ${addon.title}`}
              />
            </Card.Panel>
          </Card.Root>
        </section>
      ))}
    </DocsPage>
  );
}
