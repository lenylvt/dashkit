import { DashboardIcon } from "@/web/design-system/foundations/icons";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { Card } from "@/web/design-system/primitives/card";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

/** The dashboard's first page: the key numbers of the workspace once it has some. */
export function OverviewPage() {
  return (
    <DashboardPage description="The state of your workspace at a glance.">
      <Card.Root>
        <Card.Panel>
          <EmptyState
            icon={DashboardIcon}
            title="Nothing to measure yet"
            description="Key numbers show up here once the workspace has records."
          />
        </Card.Panel>
      </Card.Root>
    </DashboardPage>
  );
}
