import { useAppHotkeys } from "@tanstack/react-hotkeys";
import type { ReactNode } from "react";

import { SearchIcon } from "@/web/design-system/foundations/icons";
import { AppShell } from "@/web/design-system/molecules/app-shell";
import { useCommandMenu } from "@/web/design-system/molecules/command-menu-provider";
import { PageHeader } from "@/web/design-system/molecules/page-header";
import { Breadcrumb } from "@/web/design-system/primitives/breadcrumb";
import { Button } from "@/web/design-system/primitives/button";

import { ContentSection } from "./content-section";
import { ControlsSection } from "./controls-section";
import { DataSection } from "./data-section";
import { FormsSection } from "./forms-section";
import { GALLERY_SECTIONS } from "./gallery-sections";
import { GallerySidebar } from "./gallery-sidebar";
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
  patterns: <PatternsSection />,
};

export function GalleryPage() {
  const appHotkeys = useAppHotkeys();
  const commandMenu = useCommandMenu();

  return (
    <AppShell sidebar={<GallerySidebar />} collapseHotkey={appHotkeys["sidebar.toggle"]}>
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 pt-2 pb-8 md:px-6 md:pt-4 md:pb-12">
        <PageHeader
          breadcrumb={
            <Breadcrumb.Root>
              <Breadcrumb.Item to="/">Home</Breadcrumb.Item>
              <Breadcrumb.Current>Design system</Breadcrumb.Current>
            </Breadcrumb.Root>
          }
          title="Design system"
          description="Every component, in light and dark, at its real size."
          actions={
            <Button
              variant="ghost"
              icon={SearchIcon}
              hotkey={appHotkeys["command-menu.open"].hotkey ?? undefined}
              onClick={() => commandMenu.setIsOpen(true)}
            >
              Search
            </Button>
          }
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
    </AppShell>
  );
}
