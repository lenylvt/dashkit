import { useState } from "react";

import { DatePicker } from "@/web/design-system/molecules/date-picker";
import type { DateRange } from "@/web/design-system/primitives/calendar";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { Sheet } from "@/web/design-system/primitives/sheet";
import { TagInput } from "@/web/design-system/primitives/tag-input";

import { ActivityDemo } from "./activity-demo";
import { ProjectFlowDemo } from "./project-flow-demo";
import { SettingsDemo } from "./settings-demo";
import { StatsDemo } from "./stats-demo";
import { UploadsDemo } from "./uploads-demo";

const LABELS = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "marketing", label: "Marketing" },
  { value: "research", label: "Research" },
  { value: "support", label: "Support" },
] as const;

type Label = { value: (typeof LABELS)[number]["value"]; label: string };

/** Dashboards, settings, flows, dates, tags, uploads, sheets and history. */
export function PatternsSection() {
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [trip, setTrip] = useState<DateRange>({ start: null, end: null });
  const [labels, setLabels] = useState<Array<Label>>([{ value: "design", label: "Design" }]);
  // Read once, so the activity's relative times stay put while the page is open.
  const [now] = useState(() => Date.now());
  // A flight cannot leave in the past.
  const [startOfToday] = useState(() => new Date(new Date().setHours(0, 0, 0, 0)));
  return (
    <div className="flex flex-col gap-6">
      <StatsDemo />
      <SettingsDemo />
      <Card.Root>
        <Card.Panel className="grid gap-6 sm:grid-cols-2">
          <DatePicker
            label="Due date"
            value={dueDate}
            onValueChange={setDueDate}
            isDateDisabled={(date) => date.getDay() === 0 || date.getDay() === 6}
          />
          <DatePicker
            mode="range"
            label="Trip dates"
            placeholder="Pick your dates"
            value={trip}
            onValueChange={setTrip}
            isDateDisabled={(date) => date < startOfToday}
          />
          <TagInput
            label="Labels"
            placeholder="Add a label"
            options={LABELS}
            value={labels}
            onValueChange={setLabels}
          />
        </Card.Panel>
        <Card.Panel className="flex flex-wrap gap-3">
          <ProjectFlowDemo />
          <Sheet.Root stops="half-full">
            <Sheet.Trigger>
              <Button>Open sheet</Button>
            </Sheet.Trigger>
            <Sheet.Popup>
              <Sheet.Title>Share Pricing</Sheet.Title>
              <Sheet.Description>
                Drag up for the whole sheet, or down to close it.
              </Sheet.Description>
              <ActivityDemo now={now} />
            </Sheet.Popup>
          </Sheet.Root>
        </Card.Panel>
      </Card.Root>
      <Card.Root>
        <Card.Panel>
          <UploadsDemo />
        </Card.Panel>
        <Card.Panel>
          <ActivityDemo now={now} />
        </Card.Panel>
      </Card.Root>
    </div>
  );
}
