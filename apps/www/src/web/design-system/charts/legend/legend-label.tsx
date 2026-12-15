import { cn } from "../../foundations/cn";
import { useLegendItem } from "./legend-context";

export interface LegendLabelProps {
  /** Label class name. Default: "text-body font-medium" */
  className?: string;
}

export function LegendLabel({ className = "text-body font-medium" }: LegendLabelProps) {
  const { item } = useLegendItem();

  return <span className={cn("text-primary-foreground", className)}>{item.label}</span>;
}

LegendLabel.displayName = "LegendLabel";
