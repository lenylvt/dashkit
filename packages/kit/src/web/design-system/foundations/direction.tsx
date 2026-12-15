import { DirectionProvider as BaseDirectionProvider } from "@base-ui/react/direction-provider";
import type { ReactNode } from "react";

/**
 * Tells every Base UI part the reading direction, taken from <html dir>, so keyboard arrows,
 * popups and the Drawer mirror in right-to-left languages. Wraps the app once.
 */
export function DirectionProvider({ children }: { children: ReactNode }) {
  const direction = document.documentElement.dir === "rtl" ? "rtl" : "ltr";
  return <BaseDirectionProvider direction={direction}>{children}</BaseDirectionProvider>;
}
