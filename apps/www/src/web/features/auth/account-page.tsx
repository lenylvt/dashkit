import { SignOutIcon } from "@/web/design-system/foundations/icons";
import { SettingsSection } from "@/web/design-system/molecules/settings-section";
import { Button } from "@/web/design-system/primitives/button";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

import { PasskeysSection } from "./passkeys-section";
import { useCurrentUser } from "./use-current-user";
import { useSignOut } from "./use-sign-out";

/** Who is signed in on this device, how they sign in, and the way out. */
export function AccountPage() {
  const user = useCurrentUser();
  const signOut = useSignOut();

  return (
    <DashboardPage description="Who you are in this workspace and how you sign in." width="narrow">
      <SettingsSection.Root title="Profile">
        <SettingsSection.Row
          label={user.name}
          description={user.email}
          control={
            <Button icon={SignOutIcon} onClick={() => void signOut()}>
              Sign out
            </Button>
          }
        />
      </SettingsSection.Root>
      <PasskeysSection />
    </DashboardPage>
  );
}
