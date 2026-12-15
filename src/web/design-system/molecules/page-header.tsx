import type { ReactNode } from "react";

type PageHeaderProps = {
  /** The page's name, the same as its route title and its sidebar item. */
  title: string;
  /** One sentence on what the page is for. */
  description?: string;
  /** The page's actions, the primary one last: Buttons. */
  actions?: ReactNode;
  /** A Breadcrumb, when the page sits under another. */
  breadcrumb?: ReactNode;
  /** What switches the view below: Tabs.List or a SegmentedControl. */
  children?: ReactNode;
};

/** The top of every page: where you are, what it is for, and what you can do here. */
export function PageHeader({ title, description, actions, breadcrumb, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4">
      {breadcrumb}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-display font-semibold break-words text-balance">{title}</h1>
          {description !== undefined && (
            <p className="text-body break-words text-secondary-foreground text-pretty">
              {description}
            </p>
          )}
        </div>
        {actions !== undefined && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
      {children}
    </header>
  );
}
