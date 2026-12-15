import { useState } from "react";

import { SettingsSection } from "@/web/design-system/molecules/settings-section";
import { Button } from "@/web/design-system/primitives/button";
import { Select } from "@/web/design-system/primitives/select";
import { Switch } from "@/web/design-system/primitives/switch";
import { useToast } from "@/web/design-system/primitives/toast";

const DIGESTS = [
  { value: "daily", label: "Every day" },
  { value: "weekly", label: "Every week" },
  { value: "never", label: "Never" },
] as const;

/** A settings group: each row applies at once, so there is no Save button; a toast confirms it with an Undo. */
export function SettingsDemo() {
  const [isNotifying, setIsNotifying] = useState(true);
  const [digest, setDigest] = useState<(typeof DIGESTS)[number]["value"]>("weekly");
  const toast = useToast();
  const [isExporting, setIsExporting] = useState(false);
  return (
    <SettingsSection.Root
      title="Notifications"
      description="What we send you, and how often. Changes apply at once."
    >
      <SettingsSection.Row
        label="Mentions"
        description="When someone mentions you in a page or a comment."
        control={
          <Switch
            label="Mentions"
            layout="control"
            checked={isNotifying}
            onCheckedChange={(isOn) => {
              setIsNotifying(isOn);
              toast.show({
                title: isOn ? "Mentions turned on" : "Mentions turned off",
                action: { label: "Undo", onClick: () => setIsNotifying(!isOn) },
              });
            }}
          />
        }
      />
      <SettingsSection.Row
        label="Digest"
        description="A summary of what changed in your pages."
        control={
          <Select
            label="Digest"
            labelVisibility="hidden"
            options={DIGESTS}
            value={digest}
            onValueChange={(next) => {
              const previous = digest;
              setDigest(next);
              const option = DIGESTS.find((entry) => entry.value === next);
              toast.show({
                title: `Digest: ${option?.label ?? next}`,
                action: { label: "Undo", onClick: () => setDigest(previous) },
              });
            }}
          />
        }
      />
      <SettingsSection.Row
        label="Your data"
        description="Every page and comment, as one archive."
        control={
          <Button
            status={isExporting ? "pending" : "idle"}
            pendingLabel="Exporting…"
            onClick={() => {
              setIsExporting(true);
              // Stands in for the request that builds the archive.
              setTimeout(() => {
                setIsExporting(false);
                toast.show({ title: "Archive sent to your email", type: "success" });
              }, 1500);
            }}
          >
            Export data
          </Button>
        }
      />
    </SettingsSection.Root>
  );
}
