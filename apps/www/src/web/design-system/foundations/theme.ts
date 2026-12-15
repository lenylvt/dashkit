import { useSyncExternalStore } from "react";

const DARK_QUERY = "(prefers-color-scheme: dark)";
// The choice outlives a reload and reaches the other open tabs through the storage event.
const PREFERENCE_KEY = "theme";

/** What the person picked: follow the system, or always light or dark. */
export const THEME_PREFERENCES = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

function readPreference(): ThemePreference {
  const stored = localStorage.getItem(PREFERENCE_KEY);
  return THEME_PREFERENCES.find((preference) => preference === stored) ?? "system";
}

function systemTheme() {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** The theme in use, light or dark. */
export type Theme = ReturnType<typeof systemTheme>;

function currentTheme(): Theme {
  const preference = readPreference();
  return preference === "system" ? systemTheme() : preference;
}

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  listeners.add(onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    listeners.delete(onChange);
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
export function setThemePreference(preference: ThemePreference) {
  localStorage.setItem(PREFERENCE_KEY, preference);
  for (const listener of listeners) {
    listener();
  }
}

/** The current theme, for code that needs it in JS. */
export function useTheme() {
  return useSyncExternalStore<Theme>(subscribe, currentTheme, () => "light");
}

/** The person's choice, for a theme setting. */
export function useThemePreference() {
  return useSyncExternalStore<ThemePreference>(subscribe, readPreference, () => "system");
}
