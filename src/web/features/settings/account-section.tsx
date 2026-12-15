import { SettingsSection } from "@/web/design-system/molecules/settings-section";
import { Button } from "@/web/design-system/primitives/button";
import { useCurrentUser, useSignOut } from "@/web/features/auth";

/** Who is signed in on this device, and the way out. */
export function AccountSection() {
  const user = useCurrentUser();
  const signOut = useSignOut();

  return (
    <SettingsSection.Root title="Account">
      <SettingsSection.Row
        label={user.name}
        description={user.email}
        control={<Button onClick={() => void signOut()}>Sign out</Button>}
      />
    </SettingsSection.Root>
  );
}
