import { useSyncExternalStore } from "react";

import { createStoredPreference } from "./stored-preference";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** What the person picked: follow the system, or always light or dark. */
export const THEME_PREFERENCES = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

const preference = createStoredPreference<ThemePreference>({
  key: "theme",
  values: THEME_PREFERENCES,
  fallback: "system",
});

function systemTheme() {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** The theme in use, light or dark. */
export type Theme = ReturnType<typeof systemTheme>;

function currentTheme(): Theme {
  const picked = preference.read();
  return picked === "system" ? systemTheme() : picked;
}

/** The saved choice or the system's own, whichever changes. */
function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  const unsubscribe = preference.subscribe(onChange);
  return () => {
    media.removeEventListener("change", onChange);
    unsubscribe();
  };
}

function applyThemeClass() {
  const root = document.documentElement;
  // Every color changes at once: transitions are off for the frame the class flips.
  root.dataset.themeSwitching = "";
  root.classList.toggle("dark", currentTheme() === "dark");
  // Reading a computed style forces the new colors to apply now, while transitions are still off.
  void getComputedStyle(root).color;
  delete root.dataset.themeSwitching;
}

/**
 * Puts the `.dark` class on <html>: from the system, unless the person picked light or dark with
 * setThemePreference. Call once at startup.
 */
export function applySystemTheme() {
  applyThemeClass();
  subscribe(applyThemeClass);
}

/** Saves the person's choice and applies it at once, in this tab and the others. */
export const setThemePreference = preference.set;

/** The current theme, for code that needs it in JS. */
export function useTheme() {
  return useSyncExternalStore<Theme>(subscribe, currentTheme, () => "light");
}

/** The person's choice, for a theme setting. */
export const useThemePreference = preference.use;
