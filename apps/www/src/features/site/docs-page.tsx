import type { ReactNode } from "react";

import { PageHeader } from "@/web/design-system/molecules/page-header";
import { PageLayout } from "@/web/design-system/molecules/page-layout";
import { Breadcrumb } from "@/web/design-system/primitives/breadcrumb";

type DocsPageProps = {
  title: string;
  description: string;
  /** Under the introduction, so its breadcrumb leads back there. */
  isNested?: boolean;
  children: ReactNode;
};

/** One page of the docs: its header, then its sections, at the page width every page shares. */
export function DocsPage({ title, description, isNested = true, children }: DocsPageProps) {
  return (
    <PageLayout>
      <PageHeader
        breadcrumb={
          isNested ? (
            <Breadcrumb.Root>
              <Breadcrumb.Item to="/">Docs</Breadcrumb.Item>
              <Breadcrumb.Current>{title}</Breadcrumb.Current>
            </Breadcrumb.Root>
          ) : undefined
        }
        title={title}
        description={description}
      />
      {children}
    </PageLayout>
  );
}

/** A titled part of a docs page. */
export function DocsSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-3">
      <h2 id={`${id}-title`} className="text-title font-semibold text-balance">
        {title}
      </h2>
      {children}
    </section>
  );
}
