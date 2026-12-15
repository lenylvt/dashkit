import { AlertIcon, FolderIcon } from "@/web/design-system/foundations/icons";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { Accordion } from "@/web/design-system/primitives/accordion";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { CodeBlock } from "@/web/design-system/primitives/code-block";
import { Collapsible } from "@/web/design-system/primitives/collapsible";
import { ScrollArea } from "@/web/design-system/primitives/scroll-area";
import { Tabs } from "@/web/design-system/primitives/tabs";

import { EnterDemo } from "./enter-demo";
import { LoadingDemo } from "./loading-demo";
import { PeopleSummary } from "./people-summary";

const ACTIVITY = [
  "Ada published Pricing",
  "Grace edited Onboarding",
  "Alan commented on Roadmap",
  "Katherine invited Linus",
  "Margaret archived Old notes",
  "Ada renamed Drafts",
  "Grace restored Launch plan",
];

/** The states of a data view, an entrance, then sections that open and a scrolling region. */
export function ContentSection() {
  return (
    <Card.Root>
      <Card.Panel resize="animate">
        <Tabs.Root defaultValue="filled">
          <Tabs.List label="Data view states">
            <Tabs.Tab value="filled">Filled</Tabs.Tab>
            <Tabs.Tab value="loading">Loading</Tabs.Tab>
            <Tabs.Tab value="empty">Empty</Tabs.Tab>
            <Tabs.Tab value="error">Error</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="filled">
            <PeopleSummary />
          </Tabs.Panel>
          <Tabs.Panel value="loading">
            <LoadingDemo />
          </Tabs.Panel>
          <Tabs.Panel value="empty">
            <EmptyState
              icon={FolderIcon}
              title="No projects yet"
              description="Projects hold your pages and the people working on them."
              action={<Button variant="primary">Create project</Button>}
            />
          </Tabs.Panel>
          <Tabs.Panel value="error">
            <EmptyState
              icon={AlertIcon}
              title="Couldn’t load the people on this project"
              description="The connection dropped. Your changes are safe."
              action={<Button>Try again</Button>}
            />
          </Tabs.Panel>
        </Tabs.Root>
      </Card.Panel>
      <Card.Panel>
        <EnterDemo />
      </Card.Panel>
      <Card.Panel className="flex flex-col gap-2">
        <CodeBlock code="vpx dashkit add data-table" copyLabel="Copy command" />
        <CodeBlock
          code="vpx cf workers secrets update BETTER_AUTH_SECRET --worker acme-admin --env production"
          copyLabel="Copy command"
        />
      </Card.Panel>
      <Card.Panel>
        <Accordion.Root>
          <Accordion.Item value="publish">
            <Accordion.Trigger>Who can read a published page?</Accordion.Trigger>
            <Accordion.Panel>
              Anyone with its link. Unpublish it to make it private again.
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="history">
            <Accordion.Trigger>How long is history kept?</Accordion.Trigger>
            <Accordion.Panel>
              Every change is kept for 30 days, then daily versions for a year.
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion.Root>
      </Card.Panel>
      <Card.Panel className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Collapsible.Root>
          <Collapsible.Trigger>Advanced options</Collapsible.Trigger>
          <Collapsible.Panel>
            Custom domain, password protection and search indexing.
          </Collapsible.Panel>
        </Collapsible.Root>
        <ScrollArea label="Recent activity" surface="inset" className="h-32">
          <ul className="flex flex-col gap-2 p-3 text-body text-secondary-foreground">
            {ACTIVITY.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
        </ScrollArea>
      </Card.Panel>
    </Card.Root>
  );
}
