import { defineAppHotkeys } from "@tanstack/react-hotkeys";

/**
 * Every app-wide action shortcut, in one catalog: the command menu and the shortcut hints read it.
 * Going to a page is not here: each route sets its "G then <letter>" in staticData.nav.hotkey (a
 * single letter is too easy to fire by accident, and ⌘ + letter often belongs to the browser).
 */
export const appHotkeys = defineAppHotkeys({
  "command-menu.open": { hotkey: "Mod+K", meta: { name: "Open the command menu" } },
  "sidebar.toggle": { hotkey: "Mod+B", meta: { name: "Collapse or expand the sidebar" } },
});

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys;
  }
}
