import { createContext, use } from "react";

import type { DashKitConfig } from "./dashkit-config";

export const DashKitContext = createContext<DashKitConfig | null>(null);

/** The dashboard's config, from DashKitProvider. */
export function useDashKit() {
  const config = use(DashKitContext);
  if (!config) {
    throw new Error("useDashKit needs a DashKitProvider above it");
  }
  return config;
}
