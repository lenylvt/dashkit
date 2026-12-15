import { SegmentedControl } from "../../primitives/segmented-control";
import { useOptionalGantt } from "./gantt-context";
import { GANTT_SCALE_NAMES } from "./gantt-scales";
import type { GanttScaleName } from "./gantt-scales";

export interface GanttScaleToggleProps {
  /** Controlled value — defaults to the surrounding chart's scale. */
  value?: GanttScaleName;
  onValueChange?: (scale: GanttScaleName) => void;
  /** Options. Default: the chart's `scales`, else all. */
  scales?: GanttScaleName[];
  formatLabel?: (scale: GanttScaleName) => string;
  className?: string;
}

/**
 * Week / Month switch. Inside a chart it drives the chart's scale; outside, pass `value` +
 * `onValueChange` (and the same props to `GanttChart`). bklit draws its own pill here; this is the
 * design system's SegmentedControl, so it reads and moves like every other switch.
 */
export function GanttScaleToggle({
  value: valueProp,
  onValueChange,
  scales: scalesProp,
  formatLabel = (s) => s.charAt(0).toUpperCase() + s.slice(1),
  className,
}: GanttScaleToggleProps) {
  const gantt = useOptionalGantt();
  const value = valueProp ?? gantt?.scale ?? "month";
  const scales = scalesProp ?? gantt?.scales ?? GANTT_SCALE_NAMES;
  const select = (next: GanttScaleName) => {
    if (next === value) {
      return;
    }
    onValueChange?.(next);
    if (valueProp === undefined) {
      gantt?.setScale(next);
    }
  };

  return (
    <SegmentedControl
      className={className}
      label="Time scale"
      options={scales.map((name) => ({ value: name, label: formatLabel(name) }))}
      value={value}
      onValueChange={select}
    />
  );
}

GanttScaleToggle.displayName = "GanttScaleToggle";
