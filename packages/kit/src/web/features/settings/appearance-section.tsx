import { setAccent, useAccent } from "@/web/design-system/foundations/accent";
import { setPageWidth, usePageWidth } from "@/web/design-system/foundations/page-width";
import { setThemePreference, useThemePreference } from "@/web/design-system/foundations/theme";
import { SettingsSection } from "@/web/design-system/molecules/settings-section";
import { AccentPicker } from "@/web/design-system/primitives/accent-picker";
import { SegmentedControl } from "@/web/design-system/primitives/segmented-control";
import { Select } from "@/web/design-system/primitives/select";

import { PAGE_WIDTH_OPTIONS } from "./page-width-options";
import { THEME_OPTIONS } from "./theme-options";

/** Theme, accent colour and page width: how the app looks on this device, applied at once. */
export function AppearanceSection() {
  const themePreference = useThemePreference();
  const accent = useAccent();
  const pageWidth = usePageWidth();

  return (
    <SettingsSection.Root title="Appearance" description="Applies on this device right away.">
      <SettingsSection.Row
        label="Theme"
        description="Match the system, or keep one theme at all hours."
        control={
          <Select
            label="Theme"
            labelVisibility="hidden"
            options={THEME_OPTIONS}
            value={themePreference}
            onValueChange={setThemePreference}
            className="w-full"
          />
        }
      />
      <SettingsSection.Row
        label="Accent colour"
        description="Buttons, links, focus rings and selected items."
        control={<AccentPicker label="Accent colour" value={accent} onValueChange={setAccent} />}
      />
      <SettingsSection.Row
        label="Page width"
        description="How wide every page may grow on a large screen. Phones always use the full width."
        control={
          <SegmentedControl
            label="Page width"
            options={PAGE_WIDTH_OPTIONS}
            value={pageWidth}
            onValueChange={setPageWidth}
          />
        }
      />
    </SettingsSection.Root>
  );
}
