import type { ReactNode } from "react";

import type { DashKitConfig } from "./dashkit-config";
import { DashKitContext } from "./dashkit-context";

/** Makes the config readable by the layout, the sidebar and the command menu. Mount once. */
export function DashKitProvider({
  config,
  children,
}: {
  config: DashKitConfig;
  children: ReactNode;
}) {
  return <DashKitContext value={config}>{children}</DashKitContext>;
}
