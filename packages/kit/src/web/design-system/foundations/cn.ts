import { clsx } from "clsx";
import type { ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Our theme replaces Tailwind's scales, so tailwind-merge must know these are font sizes, not colors.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "title", "subtitle", "body", "caption", "micro", "prose"] },
      ],
    },
  },
});

/** Joins class names and lets a later Tailwind class win over an earlier one of the same kind. */
export function cn(...inputs: Array<ClassValue>) {
  return twMerge(clsx(inputs));
}
