import { defineAppHotkeys } from "@tanstack/react-hotkeys";

/**
 * Every app-wide shortcut, in one catalog: the command menu and the shortcut hints read it.
 * Navigation uses "G then <letter>" sequences: a single letter is too easy to fire by accident,
 * and ⌘ + letter often belongs to the browser.
 */
export const appHotkeys = defineAppHotkeys({
  "command-menu.open": { hotkey: "Mod+K", meta: { name: "Open the command menu" } },
  "go.design-system": { hotkey: ["G", "D"], meta: { name: "Go to the design system" } },
  "sidebar.toggle": { hotkey: "Mod+B", meta: { name: "Collapse or expand the sidebar" } },
});

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys;
  }
}
