import { AnimatePresence, m } from "motion/react";

import { exitBlur, spring } from "../foundations/springs";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";

type IconSwapProps = {
  icon: IconGlyph;
  /** Names the state the icon shows ("copied", "collapsed"); a new one swaps the icon. */
  state: string;
};

/**
 * One icon replaced by another in place: the old one shrinks out with a blur as the new one grows
 * in. Pass it as an IconButton's icon when the button's state changes (copy then check, open then
 * close).
 */
export function IconSwap({ icon, state }: IconSwapProps) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <m.span
        key={state}
        initial={{ opacity: 0, scale: 0.25, filter: exitBlur }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, scale: 0.25, filter: exitBlur, transition: spring.fast.exit }}
        transition={spring.fast}
        className="flex will-change-transform"
      >
        <Icon icon={icon} />
      </m.span>
    </AnimatePresence>
  );
}
