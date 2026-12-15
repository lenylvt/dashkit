import { useFormatForDisplay } from "@tanstack/react-hotkeys";

import { cn } from "../foundations/cn";
import { Kbd } from "./kbd";

type Hotkey = Parameters<ReturnType<typeof useFormatForDisplay>>[0];

/** formatForDisplay returns one chord's keys or one list per step of a sequence: always the latter. */
function toSteps(parts: string | Array<string> | Array<Array<string>>) {
  if (typeof parts === "string") {
    return [[parts]];
  }
  const steps: Array<Array<string>> = [];
  const chord: Array<string> = [];
  for (const part of parts) {
    if (typeof part === "string") {
      chord.push(part);
    } else {
      steps.push(part);
    }
  }
  if (chord.length > 0) {
    steps.unshift(chord);
  }
  return steps;
}

type ShortcutProps = {
  /** A chord ("Mod+K"), or the chords of a sequence (["G", "I"]) shown as "G then I". */
  hotkey: Hotkey;
  className?: string;
};

/**
 * The keys of a shortcut as key caps, written for the user's platform (⌘ on Apple, Ctrl elsewhere).
 * Visual only: put aria-keyshortcuts on the control the shortcut triggers.
 */
export function Shortcut({ hotkey, className }: ShortcutProps) {
  const formatForDisplay = useFormatForDisplay();
  const steps = toSteps(formatForDisplay(hotkey, { parts: true }));
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center gap-1", className)}>
      {steps.map((keys, index) => (
        <span key={keys.join("+")} className="inline-flex items-center gap-1">
          {index > 0 && <span className="text-caption text-tertiary-foreground">then</span>}
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      ))}
    </span>
  );
}
