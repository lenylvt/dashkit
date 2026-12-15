import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

import { AppearanceSection } from "./appearance-section";

export function SettingsPage() {
  return (
    <DashboardPage description="How the dashboard looks and behaves for you.">
      <AppearanceSection />
    </DashboardPage>
  );
}
