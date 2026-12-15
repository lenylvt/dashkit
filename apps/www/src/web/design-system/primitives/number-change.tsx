import { AnimatePresence, m } from "motion/react";

import { exitBlur, spring, swapDistance } from "../foundations/springs";

type NumberChangeProps = {
  value: number;
  /** Intl options: currency, percent, compact notation. */
  format?: Intl.NumberFormatOptions;
};

/**
 * Number subtle change: a number that changes in place, where only the digits that changed
 * cross-fade (1,299 → 1,300 moves three digits, not four). Tabular figures, so nothing shifts.
 * For a value that changes while people watch it: a count, a total, a live stat.
 */
export function NumberChange({ value, format }: NumberChangeProps) {
  const text = new Intl.NumberFormat(undefined, format).format(value);
  // Digits, separators and signs are single code units, so splitting by unit is safe here.
  const characters = text.split("");
  return (
    <span className="inline-flex tabular-nums">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {characters.map((character, index) => (
          // Keyed from the end: units stay units when the number gains a digit.
          <span key={characters.length - index} className="inline-flex">
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={character}
                initial={{ opacity: 0, y: swapDistance, filter: exitBlur }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  y: -swapDistance,
                  filter: exitBlur,
                  transition: spring.fast.exit,
                }}
                transition={spring.fast}
                className="inline-block"
              >
                {character}
              </m.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
    </span>
  );
}
