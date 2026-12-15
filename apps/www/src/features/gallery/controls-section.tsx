import { useState } from "react";

import {
  CheckIcon,
  GridIcon,
  ListIcon,
  SearchIcon,
  SparklesIcon,
  ToolIcon,
} from "@/web/design-system/foundations/icons";
import { Badge } from "@/web/design-system/primitives/badge";
import { Button } from "@/web/design-system/primitives/button";
import type { ButtonStatus } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { Checkbox } from "@/web/design-system/primitives/checkbox";
import { Input } from "@/web/design-system/primitives/input";
import { OtpField } from "@/web/design-system/primitives/otp-field";
import { SegmentedControl } from "@/web/design-system/primitives/segmented-control";
import { Select } from "@/web/design-system/primitives/select";
import { Shortcut } from "@/web/design-system/primitives/shortcut";
import { Slider } from "@/web/design-system/primitives/slider";
import { Switch } from "@/web/design-system/primitives/switch";

const VIEWS = [
  { value: "list", label: "List", icon: ListIcon },
  { value: "grid", label: "Grid", icon: GridIcon },
] as const;

const PLANS = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
] as const;

type View = (typeof VIEWS)[number]["value"];
type Plan = (typeof PLANS)[number]["value"];

/** Buttons, fields and choices. */
export function ControlsSection() {
  const [view, setView] = useState<View>("list");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [isNotifying, setIsNotifying] = useState(true);
  const [volume, setVolume] = useState(0.4);
  const [code, setCode] = useState("");
  const [saveStatus, setSaveStatus] = useState<ButtonStatus>("idle");
  // Stands in for a request: pending while it runs, then "Saved" for a moment.
  const save = () => {
    setSaveStatus("pending");
    setTimeout(() => setSaveStatus("success"), 1200);
    setTimeout(() => setSaveStatus("idle"), 2800);
  };

  return (
    <Card.Root className="grid grid-cols-1 sm:grid-cols-3">
      <Card.Panel className="flex flex-wrap items-center justify-center gap-3 sm:col-span-2">
        <Button
          variant="primary"
          status={saveStatus}
          pendingLabel="Saving…"
          successLabel="Saved"
          onClick={save}
        >
          Save changes
        </Button>
        <Button>Cancel</Button>
        <Button disabled disabledReason="Add a title before publishing">
          Publish
        </Button>
      </Card.Panel>
      <Card.Panel className="flex items-center justify-center">
        <Switch label="Send notifications" checked={isNotifying} onCheckedChange={setIsNotifying} />
      </Card.Panel>
      <Card.Panel className="sm:col-span-2">
        <Input
          icon={SearchIcon}
          type="search"
          aria-label="Search pages"
          placeholder="Search pages"
        />
      </Card.Panel>
      <Card.Panel className="flex flex-col justify-center gap-3">
        <Checkbox label="Email me a receipt" />
        <Checkbox label="Remember this device" defaultChecked />
      </Card.Panel>
      <Card.Panel className="flex items-center justify-center">
        <Shortcut hotkey={["G", "I"]} />
      </Card.Panel>
      <Card.Panel className="flex items-center justify-center sm:col-span-2">
        <SegmentedControl label="View" options={VIEWS} value={view} onValueChange={setView} />
      </Card.Panel>
      <Card.Panel className="flex items-center">
        <Slider
          format={{ style: "percent" }}
          max={1}
          step={0.01}
          label="Volume"
          value={volume}
          onValueChange={setVolume}
        />
      </Card.Panel>
      <Card.Panel>
        <Select
          label="Plan"
          placeholder="Choose a plan"
          options={PLANS}
          value={plan}
          onValueChange={setPlan}
        />
      </Card.Panel>
      <Card.Panel className="flex items-center justify-center gap-2">
        <Badge icon={SparklesIcon}>Design</Badge>
        <Badge icon={ToolIcon} variant="accent">
          Code
        </Badge>
      </Card.Panel>
      <Card.Panel className="sm:col-span-2">
        <OtpField
          label="Verification code"
          description="Sent to your email."
          value={code}
          onValueChange={setCode}
        />
      </Card.Panel>
      <Card.Panel className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="ghost" icon={CheckIcon}>
          Mark as done
        </Button>
        <Button variant="danger">Delete project</Button>
      </Card.Panel>
    </Card.Root>
  );
}
