import { setThemePreference, useThemePreference } from "@/web/design-system/foundations/theme";
import { SettingsSection } from "@/web/design-system/molecules/settings-section";
import { Select } from "@/web/design-system/primitives/select";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

import { AccountSection } from "./account-section";
import { THEME_OPTIONS } from "./theme-options";

export function SettingsPage() {
  const themePreference = useThemePreference();

  return (
    <DashboardPage description="How the dashboard looks and behaves for you." width="narrow">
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
      </SettingsSection.Root>
      <AccountSection />
    </DashboardPage>
  );
}
