import type { ReactNode } from "react";

import { PageHeader } from "@/web/design-system/molecules/page-header";
import { Breadcrumb } from "@/web/design-system/primitives/breadcrumb";

type DocsPageProps = {
  title: string;
  description: string;
  /** Under the introduction, so its breadcrumb leads back there. */
  isNested?: boolean;
  children: ReactNode;
};

/** One page of the docs: its header, then sections at reading width. */
export function DocsPage({ title, description, isNested = true, children }: DocsPageProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 pt-2 pb-8 md:px-6 md:pt-4 md:pb-12">
      <PageHeader
        breadcrumb={
          isNested ? (
            <Breadcrumb.Root>
              <Breadcrumb.Item to="/docs">Docs</Breadcrumb.Item>
              <Breadcrumb.Current>{title}</Breadcrumb.Current>
            </Breadcrumb.Root>
          ) : undefined
        }
        title={title}
        description={description}
      />
      {children}
    </div>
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
