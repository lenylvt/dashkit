import { DashboardIcon } from "@/web/design-system/foundations/icons";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { Card } from "@/web/design-system/primitives/card";
import { Link } from "@/web/design-system/primitives/link";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

/** The first page of a new dashboard: replace it with what the product shows first. */
export function HomePage() {
  return (
    <DashboardPage description="Where your dashboard starts.">
      <Card.Root>
        <Card.Panel>
          <EmptyState
            icon={DashboardIcon}
            title="Nothing here yet"
            description="Pages you add under src/web/routes/_app/ show up in the sidebar and in ⌘K by themselves."
            action={
              <Link variant="more" to="/settings">
                Choose a theme
              </Link>
            }
          />
        </Card.Panel>
      </Card.Root>
    </DashboardPage>
  );
}
