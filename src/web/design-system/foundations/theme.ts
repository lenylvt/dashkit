import { useSyncExternalStore } from "react";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function systemTheme() {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** The theme in use, light or dark, following the system. */
export type Theme = ReturnType<typeof systemTheme>;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function applyThemeClass() {
  const root = document.documentElement;
  // Every color changes at once: transitions are off for the frame the class flips.
  root.dataset.themeSwitching = "";
  root.classList.toggle("dark", systemTheme() === "dark");
  // Reading a computed style forces the new colors to apply now, while transitions are still off.
  void getComputedStyle(root).color;
  delete root.dataset.themeSwitching;
}

/** Puts the `.dark` class on <html>, following the system. Call once at startup. */
export function applySystemTheme() {
  applyThemeClass();
  subscribe(applyThemeClass);
}

/** The current theme, for code that needs it in JS. */
export function useTheme() {
  return useSyncExternalStore<Theme>(subscribe, systemTheme, () => "light");
}
