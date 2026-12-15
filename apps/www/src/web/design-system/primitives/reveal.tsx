import { AnimatePresence, m } from "motion/react";
import type { ReactNode } from "react";

import { reveal } from "../foundations/springs";
import { LiveRegion } from "./live-region";

// Only the reveal animates: going back to loading snaps, so a refresh never plays the swap backwards.
const INSTANT = { duration: 0 } as const;

type RevealProps = {
  isLoading: boolean;
  /** Skeletons shaped like the content, so nothing shifts when it arrives. */
  skeleton: ReactNode;
  /** What is loading, announced to screen readers ("Loading people"). */
  label: string;
  children: ReactNode;
};

/**
 * Skeleton loader and reveal: the skeleton pulses; when the content arrives, both sit in the same
 * slot and cross-fade with a matching blur, the skeleton out, the content in. Put it in a Card.Panel
 * with resize="animate" when the content is taller than its skeleton.
 */
export function Reveal({ isLoading, skeleton, label, children }: RevealProps) {
  return (
    // One grid cell holds both layers during the swap, so neither is pulled out of the flow.
    <div aria-busy={isLoading} className="grid">
      {/* Always mounted, so the announcement is heard when it changes. */}
      <LiveRegion>{isLoading ? label : ""}</LiveRegion>
      <AnimatePresence initial={false}>
        {isLoading ? (
          <m.div
            key="skeleton"
            className="col-start-1 row-start-1 min-w-0"
            variants={{
              shown: { opacity: 1, filter: "blur(0px)", transition: INSTANT },
              gone: { opacity: 0, filter: reveal.blur, transition: reveal.transition },
            }}
            initial="gone"
            animate="shown"
            exit="gone"
          >
            {skeleton}
          </m.div>
        ) : (
          <m.div
            key="content"
            className="col-start-1 row-start-1 min-w-0"
            variants={{
              shown: { opacity: 1, filter: "blur(0px)", transition: reveal.transition },
              hidden: { opacity: 0, filter: reveal.blur, transition: INSTANT },
            }}
            initial="hidden"
            animate="shown"
            exit="hidden"
          >
            {children}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
