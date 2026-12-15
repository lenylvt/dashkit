import { createContext, use } from "react";
import type { ReactNode } from "react";

/** The size step of a region: default (36px controls) or compact (28px). */
export type Density = "default" | "compact";

const DensityContext = createContext<Density>("default");

/**
 * Sets the size step for a region: controls 36px or 28px, icons 16px or 14px, type one step down.
 * Components follow it through CSS ([data-density="compact"] in tokens.css); useDensity is for the
 * rare code that needs the step in JS.
 */
export function DensityProvider({ density, children }: { density: Density; children: ReactNode }) {
  return (
    <DensityContext value={density}>
      <div data-density={density} className="contents">
        {children}
      </div>
    </DensityContext>
  );
}

/** The size step of the region around the caller. */
export function useDensity() {
  return use(DensityContext);
}
