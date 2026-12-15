import {
  DashboardIcon,
  GridIcon,
  HomeIcon,
  ListIcon,
  SparklesIcon,
  ToolIcon,
} from "@/web/design-system/foundations/icons";
import { Sidebar } from "@/web/design-system/molecules/sidebar";
import { GALLERY_SECTIONS } from "@/web/features/gallery";

/** The site's navigation: the guide, then each section of the components page. */
export function DocsSidebar() {
  return (
    <Sidebar.Root label="Docs">
      <Sidebar.Header name="DashKit" icon={DashboardIcon} />
      <Sidebar.Group label="Guide">
        <Sidebar.Item
          to="/docs"
          activeOptions={{ exact: true }}
          icon={HomeIcon}
          label="Introduction"
        />
        <Sidebar.Item to="/docs/addons" icon={ToolIcon} label="Add-ons" />
        <Sidebar.Item to="/docs/catalog" icon={ListIcon} label="Catalog" />
      </Sidebar.Group>
      <Sidebar.Group label="Components">
        {GALLERY_SECTIONS.map((section) => (
          <Sidebar.Item
            key={section.id}
            to="/docs/components"
            hash={section.id}
            activeOptions={{ includeHash: true }}
            icon={section.id === "patterns" ? SparklesIcon : GridIcon}
            label={section.title}
          />
        ))}
      </Sidebar.Group>
      <Sidebar.Footer>
        <Sidebar.Group label="Demo">
          <Sidebar.Item to="/" icon={DashboardIcon} label="Demo dashboard" />
        </Sidebar.Group>
      </Sidebar.Footer>
    </Sidebar.Root>
  );
}
