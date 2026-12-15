import { createFileRoute } from "@tanstack/react-router";

import { DashboardIcon } from "@/web/design-system/foundations/icons";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { Card } from "@/web/design-system/primitives/card";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

export const Route = createFileRoute("/_app/")({
  staticData: {
    title: "Home",
    nav: { group: "Workspace", icon: DashboardIcon, hotkey: "H", order: -1 },
  },
  component: HomePage,
});

// The first page of a new project, empty on purpose: the first feature replaces it.
function HomePage() {
  return (
    <DashboardPage>
      <Card.Root>
        <Card.Panel>
          <EmptyState
            icon={DashboardIcon}
            title="Nothing here yet"
            description="Each page under src/web/routes/_app/ adds itself to the sidebar, the breadcrumb and ⌘K."
          />
        </Card.Panel>
      </Card.Root>
    </DashboardPage>
  );
}
