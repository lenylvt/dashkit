import { useQuery } from "@tanstack/react-query";

import { AlertIcon, DashboardIcon } from "@/web/design-system/foundations/icons";
import { EmptyState } from "@/web/design-system/molecules/empty-state";
import { StatCard } from "@/web/design-system/molecules/stat-card";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { Link } from "@/web/design-system/primitives/link";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";
import { BUDGET_FORMAT, projectSummaryQuery } from "@/web/features/projects";

/** The dashboard's first page: the key numbers of the workspace. */
export function OverviewPage() {
  const summary = useQuery(projectSummaryQuery);
  const isLoading = summary.isPending;
  const numbers = summary.data ?? { active: 0, paused: 0, done: 0, totalBudget: 0 };
  const isEmpty =
    summary.data !== undefined && numbers.active + numbers.paused + numbers.done === 0;

  return (
    <DashboardPage description="The state of your workspace at a glance.">
      {summary.isError ? (
        <Card.Root>
          <Card.Panel>
            <EmptyState
              icon={AlertIcon}
              title="Couldn’t load the numbers"
              description="Check your connection, then try again."
              action={
                <Button variant="secondary" onClick={() => void summary.refetch()}>
                  Try again
                </Button>
              }
            />
          </Card.Panel>
        </Card.Root>
      ) : isEmpty ? (
        <Card.Root>
          <Card.Panel>
            <EmptyState
              icon={DashboardIcon}
              title="Nothing to measure yet"
              description="Key numbers show up here once the workspace has projects."
              action={
                <Link variant="more" to="/projects" search={{ new: true }}>
                  Create a project
                </Link>
              }
            />
          </Card.Panel>
        </Card.Root>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Active projects" value={numbers.active} isLoading={isLoading} />
          <StatCard label="Paused projects" value={numbers.paused} isLoading={isLoading} />
          <StatCard label="Done projects" value={numbers.done} isLoading={isLoading} />
          <StatCard
            label="Total budget"
            value={numbers.totalBudget}
            format={BUDGET_FORMAT}
            isLoading={isLoading}
          />
        </div>
      )}
    </DashboardPage>
  );
}
