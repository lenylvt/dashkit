import type { ReactNode } from "react";

import { PageHeader } from "@/web/design-system/molecules/page-header";
import { Breadcrumb } from "@/web/design-system/primitives/breadcrumb";

import { ChartsSection } from "./charts-section";
import { ContentSection } from "./content-section";
import { ControlsSection } from "./controls-section";
import { DataSection } from "./data-section";
import { FormsSection } from "./forms-section";
import { GALLERY_SECTIONS } from "./gallery-sections";
import { NavigationSection } from "./navigation-section";
import { OverlaysSection } from "./overlays-section";
import { PatternsSection } from "./patterns-section";

const SECTION_CONTENT: Record<(typeof GALLERY_SECTIONS)[number]["id"], ReactNode> = {
  controls: <ControlsSection />,
  forms: <FormsSection />,
  navigation: <NavigationSection />,
  overlays: <OverlaysSection />,
  content: <ContentSection />,
  data: <DataSection />,
  charts: <ChartsSection />,
  patterns: <PatternsSection />,
};

/** Every component in every state, at its real size: the site's Components page. */
export function GalleryPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 pt-2 pb-8 md:px-6 md:pt-4 md:pb-12">
      <PageHeader
        breadcrumb={
          <Breadcrumb.Root>
            <Breadcrumb.Item to="/docs">Docs</Breadcrumb.Item>
            <Breadcrumb.Current>Components</Breadcrumb.Current>
          </Breadcrumb.Root>
        }
        title="Components"
        description="Every component of the design system in every state, at its real size. Switch the theme with ⌘K."
      />
      {GALLERY_SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          className="flex scroll-mt-6 flex-col gap-3"
        >
          <h2 id={`${section.id}-title`} className="text-title font-semibold text-balance">
            {section.title}
          </h2>
          {SECTION_CONTENT[section.id]}
        </section>
      ))}
    </div>
  );
}
