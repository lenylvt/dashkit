import "./styles.css";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { MotionProvider } from "../design-system/foundations/motion-provider";
import { DirectionProvider } from "../design-system/foundations/direction";
import { applyAccent } from "../design-system/foundations/accent";
import { applySystemTheme } from "../design-system/foundations/theme";
import { CommandMenuProvider } from "../design-system/molecules/command-menu-provider";
import { ToastProvider } from "../design-system/primitives/toast";
import { TooltipProvider } from "../design-system/primitives/tooltip";
import { DashKitProvider } from "../dashkit/dashkit-provider";
import { routeTree } from "../route-tree.gen";
import { appHotkeys } from "./app-hotkeys";
import { dashkit } from "./dashkit";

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
