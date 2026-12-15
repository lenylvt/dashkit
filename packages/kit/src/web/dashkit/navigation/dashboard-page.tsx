import type { ReactNode } from "react";

import { PageHeader } from "@/web/design-system/molecules/page-header";
import { PageLayout } from "@/web/design-system/molecules/page-layout";
import { Breadcrumb } from "@/web/design-system/primitives/breadcrumb";

import { useBreadcrumbs } from "./use-breadcrumbs";

type DashboardPageProps = {
  /** One sentence on what the page is for. */
  description?: string;
  /** The page's actions, the primary one last: Buttons. */
  actions?: ReactNode;
  /** What switches the view below the header: Tabs.List or a SegmentedControl. */
  views?: ReactNode;
  children: ReactNode;
};

/**
 * The frame of every dashboard page. Its title and breadcrumb come from the route (staticData.title,
 * or the route's head title for a record), its width from the person's choice (PageLayout), so a
 * page only says what is specific to it.
 */
export function DashboardPage({ description, actions, views, children }: DashboardPageProps) {
  const crumbs = useBreadcrumbs();
  const current = crumbs.at(-1);
  const parents = crumbs.slice(0, -1);

  return (
    <PageLayout>
      <PageHeader
        title={current?.title ?? ""}
        description={description}
        actions={actions}
        breadcrumb={
          parents.length > 0 && current ? (
            <Breadcrumb.Root>
              {parents.map((crumb) => (
                <Breadcrumb.Item key={crumb.path} to={crumb.path}>
                  {crumb.title}
                </Breadcrumb.Item>
              ))}
              <Breadcrumb.Current>{current.title}</Breadcrumb.Current>
            </Breadcrumb.Root>
          ) : undefined
        }
      >
        {views}
      </PageHeader>
      {children}
    </PageLayout>
  );
}
