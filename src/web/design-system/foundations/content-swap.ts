import type { Variants } from "motion/react";

import { exitBlur, spring, swapDistance } from "./springs";

// Content travels a little toward where it goes: forward from the end side, back from the start.
const TRAVEL = swapDistance * 2;

/**
 * Page side-by-side, in place: the variants for content that swaps inside one surface (a step of a
 * StepDialog, a tab of the phone menu). The new content enters from the side it comes from, the old
 * leaves the other way with a blur, quicker. Use with AnimatePresence mode="popLayout", custom set
 * to the direction (1 forward, -1 back), initial="enter" animate="center" exit="exit", and
 * transition={spring.moderate}; the surface animates its measured height around it.
 */
export function contentSwapVariants(isReduced: boolean) {
  const variants: Variants = {
    enter: (from: number) => ({ opacity: 0, x: isReduced ? 0 : from * TRAVEL }),
    center: { opacity: 1, x: 0, filter: "blur(0px)" },
    exit: (from: number) => ({
      opacity: 0,
      x: isReduced ? 0 : -from * swapDistance,
      filter: exitBlur,
      transition: spring.moderate.exit,
    }),
  };
  return variants;
}
