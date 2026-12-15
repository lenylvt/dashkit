import { useRouter } from "@tanstack/react-router";

import { useDashKit } from "../dashkit-context";
import { collectNavigation } from "./collect-navigation";

/** The sidebar's sections, read from the routes' staticData: top groups, then footer groups. */
export function useNavigation() {
  const router = useRouter();
  const { groups, footerGroups = [] } = useDashKit();
  const routes = Object.values(router.routesById);

  return {
    sections: collectNavigation(routes, groups),
    footerSections: collectNavigation(routes, footerGroups),
  };
}
