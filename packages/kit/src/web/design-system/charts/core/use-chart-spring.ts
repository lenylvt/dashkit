import { useSpring } from "motion/react";
import type { MotionValue } from "motion/react";

/** The physics of a chart spring; damping is raised to critical, so it never overshoots. */
export type ChartSpringOptions = {
  stiffness?: number | undefined;
  damping?: number | undefined;
  mass?: number | undefined;
  restDelta?: number | undefined;
  restSpeed?: number | undefined;
  /** A spring set by time instead (springs.ts tiers): its bounce is forced to 0. */
  type?: "spring";
  duration?: number | undefined;
  bounce?: number | undefined;
};

// Motion's defaults when a spring leaves a value out.
const DEFAULT_STIFFNESS = 100;
const DEFAULT_DAMPING = 10;
const DEFAULT_MASS = 1;

/**
 * The design system never bounces: a spring damped below critical overshoots its target and
 * settles back, which draws the eye to motion instead of to the data. Raising the damping to
 * 2·√(stiffness·mass) keeps the spring's speed and removes the overshoot.
 */
export function withoutBounce(options: ChartSpringOptions = {}) {
  if (options.duration !== undefined) {
    return { ...options, bounce: 0 };
  }
  const stiffness = options.stiffness ?? DEFAULT_STIFFNESS;
  const mass = options.mass ?? DEFAULT_MASS;
  const critical = 2 * Math.sqrt(stiffness * mass);
  return {
    ...options,
    stiffness,
    mass,
    damping: Math.max(options.damping ?? DEFAULT_DAMPING, critical),
  };
}

/** useSpring that can never overshoot: every chart value that follows the pointer goes through it. */
export function useChartSpring(
  source: MotionValue<number> | number,
  options?: ChartSpringOptions,
): MotionValue<number> {
  // Motion types the number and MotionValue sources as separate overloads; at runtime it takes either.
  return useSpring(source as number, withoutBounce(options));
}
