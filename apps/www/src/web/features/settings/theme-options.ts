import type { SelectOption } from "@/web/design-system/primitives/select";
import type { ThemePreference } from "@/web/design-system/foundations/theme";

/** The theme choices, as the settings page and the command menu name them. */
export const THEME_OPTIONS: ReadonlyArray<SelectOption<ThemePreference>> = [
  { value: "system", label: "Match the system" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];
