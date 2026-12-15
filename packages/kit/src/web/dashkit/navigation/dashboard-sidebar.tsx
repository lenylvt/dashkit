import type { ReactNode } from "react";

import { appHotkeys } from "@/web/app/app-hotkeys";
import { useCommandMenu } from "@/web/design-system/molecules/command-menu-provider";
import { Sidebar } from "@/web/design-system/molecules/sidebar";

import { useDashKit } from "../dashkit-context";
import type { NavSection } from "./collect-navigation";
import { useNavigation } from "./use-navigation";

function Sections({ sections }: { sections: ReadonlyArray<NavSection> }) {
  return sections.map((section) => (
    <Sidebar.Group key={section.label} label={section.label}>
      {section.items.map((item) => (
        <Sidebar.Item
          key={item.path}
          to={item.path}
          // Home would otherwise be current on every page: every path starts with "/".
          activeOptions={{ exact: item.path === "/" }}
          icon={item.icon}
          label={item.label}
        />
      ))}
    </Sidebar.Group>
  ));
}

/** The dashboard's navigation, built from the routes: nothing to keep in sync by hand. */
export function DashboardSidebar({ footer }: { footer?: ReactNode }) {
  const { name, icon, search = "sidebar" } = useDashKit();
  const commandMenu = useCommandMenu();
  const { sections, footerSections } = useNavigation();

  return (
    <Sidebar.Root label="Main">
      <Sidebar.Header name={name} icon={icon} />
      {search === "sidebar" && (
        <Sidebar.Search
          label="Search"
          hotkey={appHotkeys["command-menu.open"].hotkey ?? undefined}
          onOpen={() => commandMenu.setIsOpen(true)}
        />
      )}
      <Sections sections={sections} />
      {(footerSections.length > 0 || footer !== undefined) && (
        <Sidebar.Footer>
          <Sections sections={footerSections} />
          {footer}
        </Sidebar.Footer>
      )}
    </Sidebar.Root>
  );
}
