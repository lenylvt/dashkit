import { createStoredPreference } from "./stored-preference";

/** The brand colours a person can pick; each moves the accent's hue (tokens.css, [data-accent]). */
export const ACCENTS = ["blue", "indigo", "teal", "green", "orange", "rose", "graphite"] as const;
export type Accent = (typeof ACCENTS)[number];

const accent = createStoredPreference<Accent>({ key: "accent", values: ACCENTS, fallback: "blue" });

function applyAccentAttribute() {
  const root = document.documentElement;
  // Every accent colour changes at once: transitions are off for the frame the attribute flips.
  root.dataset.themeSwitching = "";
  root.dataset.accent = accent.read();
  void getComputedStyle(root).color;
  delete root.dataset.themeSwitching;
}

/** Puts data-accent on <html> from the saved choice and keeps it in sync. Call once at startup. */
export function applyAccent() {
  applyAccentAttribute();
  accent.subscribe(applyAccentAttribute);
}

/** Saves the accent and applies it at once, in this tab and the others. */
export const setAccent = accent.set;

/** The accent in use, for a picker. */
export const useAccent = accent.use;
