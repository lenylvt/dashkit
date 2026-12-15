import { Children, isValidElement, useMemo } from "react";
import type { ReactElement, ReactNode } from "react";
import { normalizeYAxisId } from "../axes/y-axis-scales";

export interface ReferenceAreaConfig {
  yAxisId: string;
  y1?: number;
  y2?: number;
  axisLabelColor?: string;
}

interface ReferenceAreaConfigProps {
  yAxisId?: string | number;
  y1?: number;
  y2?: number;
  axisLabelColor?: string;
}

function getChildComponentName(child: ReactElement) {
  const childType = child.type as { displayName?: string; name?: string };
  return typeof child.type === "function" ? childType.displayName || childType.name || "" : "";
}

function isReferenceAreaElement(child: ReactElement): boolean {
  return getChildComponentName(child) === "ReferenceArea";
}

/** Collect {@link ReferenceArea} props from chart children for axis label styling. */
export function extractReferenceAreaConfigs(children: ReactNode): Array<ReferenceAreaConfig> {
  const configs: Array<ReferenceAreaConfig> = [];

  const visit = (node: ReactNode) => {
    Children.forEach(node, (child) => {
      if (!isValidElement(child)) {
        return;
      }

      if (isReferenceAreaElement(child)) {
        const props = child.props as ReferenceAreaConfigProps | undefined;
        if (props) {
          configs.push({
            yAxisId: normalizeYAxisId(props.yAxisId),
            y1: props.y1,
            y2: props.y2,
            axisLabelColor: props.axisLabelColor,
          });
        }
        return;
      }

      const childProps = child.props as { children?: ReactNode } | undefined;
      if (childProps?.children) {
        visit(childProps.children);
      }
    });
  };

  visit(children);
  return configs;
}

/**
 * String signature of reference area configs, so a chart can key its context
 * on the values instead of the `children` identity. `NaN` and `±Infinity`
 * are kept as strings because plain JSON turns them into `null`.
 */
export function referenceAreaConfigsSignature(configs: Array<ReferenceAreaConfig>): string {
  return JSON.stringify(configs, (_key, value) =>
    typeof value === "number" && !Number.isFinite(value) ? String(value) : value,
  );
}

/** Inverse of {@link referenceAreaConfigsSignature}. */
export function parseReferenceAreaConfigsSignature(signature: string): Array<ReferenceAreaConfig> {
  return JSON.parse(signature, (key, value) =>
    (key === "y1" || key === "y2") && typeof value === "string" ? Number(value) : value,
  ) as Array<ReferenceAreaConfig>;
}

/**
 * {@link extractReferenceAreaConfigs}, keyed by a string signature so new
 * `children` identities (every parent render) keep the same array reference
 * for the chart context.
 */
export function useReferenceAreaConfigs(children: ReactNode): Array<ReferenceAreaConfig> {
  const signature = useMemo(
    () => referenceAreaConfigsSignature(extractReferenceAreaConfigs(children)),
    [children],
  );
  return useMemo(() => parseReferenceAreaConfigsSignature(signature), [signature]);
}
