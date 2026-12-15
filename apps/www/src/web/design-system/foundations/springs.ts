import type { Transition } from "motion/react";

type Tier = Transition & { exit: Transition };

/**
 * The only three motion speeds; the bigger the thing that moves, the slower the tier.
 * Springs have no bounce: it rarely helps and draws attention. Exits are ease-out tweens one step
 * quicker, so a dismissal gets out of the way instead of replaying the entrance.
 */
export const spring = {
  /** Tooltips, icon swaps, checks, small elements. */
  fast: {
    type: "spring",
    duration: 0.15,
    bounce: 0,
    exit: { duration: 0.1, ease: [0.22, 1, 0.36, 1] },
  },
  /** Dropdowns, menus, tabs, segmented controls, toggles. */
  moderate: {
    type: "spring",
    duration: 0.25,
    bounce: 0,
    exit: { duration: 0.15, ease: [0.22, 1, 0.36, 1] },
  },
  /** Dialogs, drawers, panels, large surfaces. */
  slow: {
    type: "spring",
    duration: 0.35,
    bounce: 0,
    exit: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
  },
} as const satisfies Record<string, Tier>;

/** Small things scale more, large things less; exits barely scale. */
export const enterScale = { small: 0.97, large: 0.99 } as const;
export const exitScale = 0.99;
/** Exits soften with a blur instead of travelling far. */
export const exitBlur = "blur(4px)";
/** How far a swapped text or digit travels (Interfaces: 4px for text swaps). */
export const swapDistance = 4;

/**
 * Skeleton loader and reveal (transitions.dev): skeleton out and content in share one tween and a
 * 2px cross-blur, so the swap reads as one motion. Mirrors --duration-reveal and --reveal-blur.
 */
export const reveal = {
  transition: { duration: 0.4, ease: "easeInOut" },
  blur: "blur(2px)",
} as const satisfies { transition: Transition; blur: string };
