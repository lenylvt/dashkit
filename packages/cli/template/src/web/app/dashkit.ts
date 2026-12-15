import { defineDashKit } from "../dashkit/dashkit-config";
import { DashboardIcon } from "../design-system/foundations/icons";

/** The dashboard's name, mark and sidebar groups. Each page places itself with staticData.nav. */
export const dashkit = defineDashKit({
  name: "{{title}}",
  icon: DashboardIcon,
  groups: ["Workspace"],
  footerGroups: ["Account"],
});

declare module "../dashkit/dashkit-config" {
  interface DashKitRegister {
    config: typeof dashkit;
  }
}
