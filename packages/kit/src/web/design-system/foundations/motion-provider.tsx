import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

const loadMotionFeatures = () =>
  import("./motion-features").then((module) => module.motionFeatures);

/**
 * Wrap the app once. LazyMotion loads Motion's engine after the first paint (domMax: layout and
 * layoutId animations included); until then m.* elements render in their final state. strict makes
 * `motion.*` throw: inside the design system use `m.*` (and `Reorder` is not available, it needs
 * `motion`). With reduced motion, movement and scale stop while opacity and color fades stay.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
