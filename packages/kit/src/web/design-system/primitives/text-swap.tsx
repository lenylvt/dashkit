import type { ReactNode } from "react";

import { cn } from "../foundations/cn";

/** All states share one grid cell, so the width never changes when one replaces another. */
function Root({ children }: { children: ReactNode }) {
  return <span className="inline-grid">{children}</span>;
}

/** One state; the hidden ones stay in the cell, faded, blurred and shrunk, to keep the width. */
function State({ isShown, children }: { isShown: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden={!isShown}
      className={cn(
        "col-start-1 row-start-1 flex items-center justify-center gap-2 transition-[opacity,scale,filter] duration-(--duration-fast) ease-out",
        isShown ? "opacity-100" : "opacity-0 blur-xs motion-safe:scale-25",
      )}
    >
      {children}
    </span>
  );
}

/**
 * Text states swap: one label replaced by another in place ("Save" → "Saving…" → "Saved"), each a
 * TextSwap.State inside TextSwap.Root, or inside any element that is already an inline grid (a
 * Button). Pair it with a LiveRegion so the change is announced.
 */
export const TextSwap = { Root, State };
