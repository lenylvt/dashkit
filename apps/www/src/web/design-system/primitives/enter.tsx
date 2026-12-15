import type { ReactNode } from "react";

import { cn } from "../foundations/cn";

type GroupProps = {
  /** Its place in the entrance: 0 first, then 1, 2… each starting one stagger step later. */
  order?: number;
  children: ReactNode;
  /** Placement and inner layout only (flex, gap). */
  className?: string;
};

/** One group of an entrance (a title, a description, a button): fades, rises 8px and unblurs. */
function Group({ order = 0, children, className }: GroupProps) {
  return (
    <div
      className={cn("animate-enter", className)}
      style={{ animationDelay: `calc(var(--stagger-group) * ${order})` }}
    >
      {children}
    </div>
  );
}

type WordsProps = {
  text: string;
  /** Its place in the entrance, as for Group: the first word starts there, the rest follow. */
  order?: number;
};

/**
 * A short headline that enters word by word. Put it inside the heading element; the words stay one
 * sentence for screen readers and selection.
 */
function Words({ text, order = 0 }: WordsProps) {
  const words = text.split(" ");
  return (
    <>
      {/* One sentence for screen readers; the animated words are only what the eye sees. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, index) => (
          <span key={`${index}-${word}`}>
            <span
              className="inline-block animate-enter"
              style={{
                // Capped at the 8th word: a long headline must not keep the reader waiting.
                animationDelay: `calc(var(--stagger-group) * ${order} + var(--stagger-word) * ${Math.min(index, 8)})`,
              }}
            >
              {word}
            </span>
            {index < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * Split and stagger: an entrance in a few groups, 100ms apart, or a headline word by word, 80ms
 * apart. Only where the entrance is the point (a hero, an empty-state headline, a first step);
 * never on every block of a page, never on what people open all day.
 */
export const Enter = { Group, Words };
