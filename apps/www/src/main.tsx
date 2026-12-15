import "./styles.css";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { MotionProvider } from "@/web/design-system/foundations/motion-provider";
import { DirectionProvider } from "@/web/design-system/foundations/direction";
import { applyAccent } from "@/web/design-system/foundations/accent";
import { applySystemTheme } from "@/web/design-system/foundations/theme";
import { CommandMenuProvider } from "@/web/design-system/molecules/command-menu-provider";
import { ToastProvider } from "@/web/design-system/primitives/toast";
import { TooltipProvider } from "@/web/design-system/primitives/tooltip";
import { DashKitProvider } from "@/web/dashkit/dashkit-provider";
import { routeTree } from "./route-tree.gen";
import { appHotkeys } from "@/web/app/app-hotkeys";
import { dashkit } from "@/web/app/dashkit";

applySystemTheme();
applyAccent();

const queryClient = new QueryClient();
const router = createRouter({ routeTree, context: { queryClient } });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing #root element");
}

createRoot(root).render(
  <StrictMode>
    <DirectionProvider>
      <MotionProvider>
        <HotkeysProvider appHotkeys={appHotkeys}>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <ToastProvider>
                <CommandMenuProvider>
                  <DashKitProvider config={dashkit}>
                    <RouterProvider router={router} />
                  </DashKitProvider>
                </CommandMenuProvider>
              </ToastProvider>
            </TooltipProvider>
          </QueryClientProvider>
        </HotkeysProvider>
      </MotionProvider>
    </DirectionProvider>
  </StrictMode>,
);
