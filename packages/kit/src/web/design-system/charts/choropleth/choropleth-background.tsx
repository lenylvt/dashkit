import { BackgroundPatternLayer } from "../core/background";
import type { BackgroundProps } from "../core/background";
import { useChoroplethCamera } from "./choropleth-camera";
import { useChoroplethStable } from "./choropleth-context";

export interface ChoroplethBackgroundProps extends BackgroundProps {
  /** Fade the pattern out while the camera is focused. Default: false */
  hideOnFocus?: boolean;
}

/**
 * Static pattern behind the map — same options as the cartesian
 * `Background` (pattern, colour, opacity, edge fades). It doesn't zoom,
 * pan or tilt with the camera.
 */
export function ChoroplethBackground({ hideOnFocus = false, ...props }: ChoroplethBackgroundProps) {
  const { width, height, isLoaded, enterTransition } = useChoroplethStable();
  const { focusedKey } = useChoroplethCamera();
  const hidden = hideOnFocus && focusedKey !== null;
  return (
    <g
      className="transition-opacity duration-(--duration-moderate) ease-out"
      style={{ opacity: hidden ? 0 : 1 }}
    >
      <BackgroundPatternLayer
        {...props}
        enterTransition={enterTransition}
        height={height}
        isLoaded={isLoaded}
        width={width}
      />
    </g>
  );
}

ChoroplethBackground.displayName = "ChoroplethBackground";

export default ChoroplethBackground;
