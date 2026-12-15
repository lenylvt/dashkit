import type { ReactNode } from "react";

import { PageHeader } from "@/web/design-system/molecules/page-header";
import { Breadcrumb } from "@/web/design-system/primitives/breadcrumb";
import { cn } from "@/web/design-system/foundations/cn";

import { useBreadcrumbs } from "./use-breadcrumbs";

const WIDTHS = {
  /** Forms and settings: one column that stays readable. */
  narrow: "max-w-3xl",
  /** Tables, lists and overviews. */
  default: "max-w-6xl",
  /** Boards and wide tables that use every pixel. */
  full: "",
} as const;

type DashboardPageProps = {
  /** One sentence on what the page is for. */
  description?: string;
  /** The page's actions, the primary one last: Buttons. */
  actions?: ReactNode;
  /** What switches the view below the header: Tabs.List or a SegmentedControl. */
  views?: ReactNode;
  width?: keyof typeof WIDTHS;
  children: ReactNode;
};

/**
 * The frame of every dashboard page. Its title and breadcrumb come from the route (staticData.title,
 * or the route's head title for a record), so a page only says what is specific to it.
 */
export function DashboardPage({
  description,
  actions,
  views,
  width = "default",
  children,
}: DashboardPageProps) {
  const crumbs = useBreadcrumbs();
  const current = crumbs.at(-1);
  const parents = crumbs.slice(0, -1);

  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col gap-8 px-4 pt-2 pb-8 md:px-6 md:pt-4 md:pb-12",
        WIDTHS[width],
      )}
    >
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
    </div>
  );
}
