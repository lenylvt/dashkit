import {
  DashboardIcon,
  DocumentIcon,
  GridIcon,
  InboxIcon,
  ListIcon,
  SparklesIcon,
  SettingsIcon,
  UsersIcon,
} from "@/web/design-system/foundations/icons";
import type { IconGlyph } from "@/web/design-system/primitives/icon";
import { Sidebar } from "@/web/design-system/molecules/sidebar";

import { GALLERY_SECTIONS } from "./gallery-sections";

const SECTION_ICONS: Record<(typeof GALLERY_SECTIONS)[number]["id"], IconGlyph> = {
  controls: SettingsIcon,
  forms: DocumentIcon,
  navigation: DashboardIcon,
  overlays: GridIcon,
  content: InboxIcon,
  data: ListIcon,
  patterns: SparklesIcon,
};

/** The gallery's navigation: one item per section, the current one marked by its hash. */
export function GallerySidebar() {
  return (
    <Sidebar.Root label="Design system">
      <Sidebar.Header name="Design system" icon={GridIcon} />
      <Sidebar.Group label="Sections">
        {GALLERY_SECTIONS.map((section) => (
          <Sidebar.Item
            key={section.id}
            to="/design-system"
            hash={section.id}
            search={(previous) => previous}
            activeOptions={{ includeHash: true }}
            icon={SECTION_ICONS[section.id]}
            label={section.title}
          />
        ))}
      </Sidebar.Group>
      <Sidebar.Footer>
        <Sidebar.Group label="Team">
          <Sidebar.Item to="/" icon={UsersIcon} label="People" count={6} />
        </Sidebar.Group>
      </Sidebar.Footer>
    </Sidebar.Root>
  );
}
