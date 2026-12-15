import { LazyMotion, MotionConfig, domMax } from "motion/react";
import type { ReactNode } from "react";

/**
 * Wrap the app once. LazyMotion keeps Motion's features out of the main bundle (components use
 * `m.*`, not `motion.*`); domMax is needed for layout and layoutId animations. With reduced
 * motion, movement and scale stop while opacity and color fades stay.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
