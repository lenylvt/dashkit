import { useQuery } from "@tanstack/react-query";

import { formatFullDate } from "@/web/design-system/foundations/format-date";
import { PasskeyIcon } from "@/web/design-system/foundations/icons";
import { SettingsSection } from "@/web/design-system/molecules/settings-section";
import { AlertDialog } from "@/web/design-system/primitives/alert-dialog";
import { Button } from "@/web/design-system/primitives/button";

import { passkeysQuery } from "./passkey-queries";
import type { Passkey } from "./passkey-queries";
import { useAddPasskey } from "./use-add-passkey";
import { useRemovePasskey } from "./use-remove-passkey";

function RemovePasskey({ passkey }: { passkey: Passkey }) {
  const removePasskey = useRemovePasskey();

  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button variant="ghost">Remove</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Popup>
        <AlertDialog.Title>Remove this passkey?</AlertDialog.Title>
        <AlertDialog.Description>
          The device that holds it can no longer sign you in. You can still sign in with an email
          link, and add a passkey again.
        </AlertDialog.Description>
        <AlertDialog.Footer>
          <AlertDialog.Close>
            <Button>Keep it</Button>
          </AlertDialog.Close>
          <AlertDialog.Close>
            <Button variant="danger" onClick={() => removePasskey.mutate(passkey.id)}>
              Remove passkey
            </Button>
          </AlertDialog.Close>
        </AlertDialog.Footer>
      </AlertDialog.Popup>
    </AlertDialog.Root>
  );
}

/** The ways this person signs in with one touch: each passkey, and adding one on this device. */
export function PasskeysSection() {
  const passkeys = useQuery(passkeysQuery);
  const addPasskey = useAddPasskey();

  const addButton = (
    <Button
      icon={PasskeyIcon}
      status={addPasskey.isPending ? "pending" : "idle"}
      pendingLabel="Waiting for your device…"
      onClick={() => addPasskey.mutate()}
    >
      Add a passkey
    </Button>
  );

  return (
    <SettingsSection.Root
      title="Passkeys"
      description="Sign in with Face ID, Touch ID or your device’s screen lock instead of an email link."
      loading={{ isLoading: passkeys.isPending, label: "Loading your passkeys" }}
    >
      {passkeys.isError ? (
        <SettingsSection.Row
          label="Couldn’t load your passkeys"
          description={passkeys.error.message}
          control={<Button onClick={() => void passkeys.refetch()}>Try again</Button>}
        />
      ) : (
        <>
          {(passkeys.data ?? []).map((passkey) => (
            <SettingsSection.Row
              key={passkey.id}
              label={passkey.name ?? "Passkey"}
              description={
                passkey.createdAt === undefined
                  ? "Added earlier"
                  : `Added ${formatFullDate(passkey.createdAt)}`
              }
              control={<RemovePasskey passkey={passkey} />}
            />
          ))}
          <SettingsSection.Row
            label={passkeys.data?.length === 0 ? "No passkey yet" : "Another device"}
            description="Your device asks where to keep it: iCloud Keychain, Google Password Manager or a security key."
            control={addButton}
          />
        </>
      )}
    </SettingsSection.Root>
  );
}
