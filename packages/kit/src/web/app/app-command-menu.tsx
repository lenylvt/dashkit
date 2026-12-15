import type { CommandGroup } from "../design-system/molecules/command-menu";
import { ACCENTS, setAccent, useAccent } from "../design-system/foundations/accent";
import {
  MoonIcon,
  PageWidthIcon,
  PaletteIcon,
  SettingsIcon,
  SunIcon,
} from "../design-system/foundations/icons";
import { setPageWidth, usePageWidth } from "../design-system/foundations/page-width";
import { setThemePreference, useThemePreference } from "../design-system/foundations/theme";
import { DashKitCommandMenu } from "../dashkit/commands/dashkit-command-menu";
import { PAGE_WIDTH_OPTIONS, THEME_OPTIONS } from "../features/settings";

const THEME_ICONS = { system: SettingsIcon, light: SunIcon, dark: MoonIcon } as const;

// "graphite" → "Graphite": the accent's name as the picker shows it.
const accentName = (accent: string) => accent.charAt(0).toUpperCase() + accent.slice(1);

/**
 * The app's one command menu, mounted in the root route so ⌘K works on every page. Pages and their
 * actions come from the routes; this adds what belongs to no page: the appearance choices.
 * Add-ons add theirs where they mount (auth: in its layout).
 */
export function AppCommandMenu() {
  const themePreference = useThemePreference();
  const accent = useAccent();
  const pageWidth = usePageWidth();

  const appearance: CommandGroup = {
    label: "Appearance",
    commands: [
      ...THEME_OPTIONS.filter((option) => option.value !== themePreference).map((option) => ({
        id: `theme:${option.value}`,
        label: `Theme: ${option.label}`,
        icon: THEME_ICONS[option.value],
        run: () => setThemePreference(option.value),
      })),
      ...ACCENTS.filter((option) => option !== accent).map((option) => ({
        id: `accent:${option}`,
        label: `Accent: ${accentName(option)}`,
        icon: PaletteIcon,
        run: () => setAccent(option),
      })),
      ...PAGE_WIDTH_OPTIONS.filter((option) => option.value !== pageWidth).map((option) => ({
        id: `page-width:${option.value}`,
        label: `Page width: ${option.label}`,
        icon: PageWidthIcon,
        run: () => setPageWidth(option.value),
      })),
    ],
  };

  return <DashKitCommandMenu commands={[appearance]} />;
}
