import { appHotkeys } from "@/web/app/app-hotkeys";
import { useCommandMenu } from "@/web/design-system/molecules/command-menu-provider";
import {
  DashboardIcon,
  GridIcon,
  HomeIcon,
  ListIcon,
  SparklesIcon,
  ToolIcon,
} from "@/web/design-system/foundations/icons";
import { Sidebar } from "@/web/design-system/molecules/sidebar";
// The sections alone, not the gallery's index: that would pull every demo into the first download.
import { GALLERY_SECTIONS } from "~/features/gallery/gallery-sections";

/** The site's navigation: the guide, then each section of the components page. */
export function DocsSidebar() {
  const commandMenu = useCommandMenu();
  return (
    <Sidebar.Root label="Docs">
      <Sidebar.Header name="DashKit" icon={DashboardIcon} />
      <Sidebar.Search
        label="Search"
        hotkey={appHotkeys["command-menu.open"].hotkey ?? undefined}
        onOpen={() => commandMenu.setIsOpen(true)}
      />
      <Sidebar.Group label="Guide">
        <Sidebar.Item to="/" activeOptions={{ exact: true }} icon={HomeIcon} label="Introduction" />
        <Sidebar.Item to="/add-ons" icon={ToolIcon} label="Add-ons" />
        <Sidebar.Item to="/catalog" icon={ListIcon} label="Catalog" />
      </Sidebar.Group>
      <Sidebar.Group label="Components">
        {GALLERY_SECTIONS.map((section) => (
          <Sidebar.Item
            key={section.id}
            to="/components"
            hash={section.id}
            activeOptions={{ includeHash: true }}
            icon={section.id === "patterns" ? SparklesIcon : GridIcon}
            label={section.title}
          />
        ))}
      </Sidebar.Group>
    </Sidebar.Root>
  );
}
