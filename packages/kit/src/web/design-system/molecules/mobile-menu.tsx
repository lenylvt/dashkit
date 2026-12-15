import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { contentSwapVariants } from "../foundations/content-swap";
import { MenuIcon } from "../foundations/icons";
import { spring } from "../foundations/springs";
import { useMeasure } from "../foundations/use-measure";
import { Icon } from "../primitives/icon";
import { Tabs } from "../primitives/tabs";
import { SidebarContext } from "./sidebar";

const SURFACE_ID = "mobile-menu-surface";
// Closing, the top items leave first; the surface follows a beat later, so nothing is left outside it.
const CLOSE_TRANSITION = { ...spring.slow, delay: spring.fast.exit.duration };

/** A length token in pixels: Motion corrects a shared surface's corners only from numbers. */
function tokenPx(name: string, times = 1) {
  const root = document.documentElement;
  const rootSize = Number.parseFloat(getComputedStyle(root).fontSize);

  return Number.parseFloat(getComputedStyle(root).getPropertyValue(name)) * rootSize * times;
}

type MenuPanelProps = {
  sidebar: ReactNode;
  onNavigate: () => void;
  phase: "opening" | "closing";
};

/** Mounted at each opening, so it starts on the group of the current page. */
function MenuPanel({ sidebar, onNavigate, phase }: MenuPanelProps) {
  // One entry per mounted group: while two copies of the list cross over, each group is there twice.
  const [entries, setEntries] = useState<Array<{ id: number; label: string; itemCount: number }>>(
    [],
  );
  const [currentGroup, setCurrentGroup] = useState<string | null>(null);
  const [chosenGroup, setChosenGroup] = useState<string | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [measureRef, bounds] = useMeasure<HTMLDivElement>();
  const isReduced = useReducedMotion() === true;

  const [menu] = useState(() => ({
    addGroup: (label: string, itemCount: number) => {
      const id = Math.random();
      setEntries((list) => [...list, { id, label, itemCount }]);
      return () => setEntries((list) => list.filter((entry) => entry.id !== id));
    },
    // The first group holding the current page wins: a page listed twice opens on its main group.
    markCurrent: (label: string) => setCurrentGroup((current) => current ?? label),
  }));

  const groups = entries.filter(
    (entry, index) => entries.findIndex((other) => other.label === entry.label) === index,
  );
  const tab = chosenGroup ?? currentGroup ?? groups[0]?.label ?? "";
  const tabItemCount = groups.find((group) => group.label === tab)?.itemCount ?? 0;
  // The stagger belongs to opening and closing; a tab change swaps the whole list instead.
  const itemPhase = phase === "closing" ? "closing" : chosenGroup === null ? "opening" : "settled";

  return (
    <Tabs.Root
      value={tab}
      onValueChange={(next) => {
        const from = groups.findIndex((group) => group.label === tab);
        const to = groups.findIndex((group) => group.label === next);
        setDirection(to < from ? -1 : 1);
        setChosenGroup(next);
      }}
    >
      <BaseDialog.Title className="sr-only">Navigation</BaseDialog.Title>
      {/* Card resize: the height follows the group, measured inside, so the tabs slide instead of jumping. */}
      <m.div
        className="-mb-4 max-h-menu overflow-x-clip overflow-y-auto overscroll-none"
        initial={false}
        animate={{ height: bounds.height > 0 ? bounds.height : "auto" }}
        transition={isReduced ? { duration: 0 } : spring.moderate}
      >
        <div ref={measureRef} className="relative">
          {/* Page side-by-side, as between the steps of StepDialog. */}
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <m.div
              // Swapped only by a tab change; the first group shown settles in place.
              key={chosenGroup ?? "initial"}
              custom={direction}
              variants={contentSwapVariants(isReduced)}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring.moderate}
            >
              <SidebarContext
                value={{
                  mode: "menu",
                  onNavigate,
                  menu,
                  menuPhase: itemPhase,
                  menuGroup: tab,
                  menuItemCount: tabItemCount,
                }}
              >
                {sidebar}
              </SidebarContext>
            </m.div>
          </AnimatePresence>
        </div>
      </m.div>
      {groups.length > 1 && (
        <div
          // Nearest the pill: first in as it opens, last out as it closes.
          className={cn(
            "flex justify-center border-t border-divider px-2 pt-2",
            itemPhase === "closing" && "animate-stagger-item-exit",
            itemPhase === "opening" && "animate-stagger-item",
          )}
          style={{
            animationDelay:
              itemPhase === "closing" ? `calc(var(--stagger-item-exit) * ${tabItemCount})` : "0ms",
          }}
        >
          <Tabs.List label="Sections">
            {groups.map(({ label }) => (
              <Tabs.Tab key={label} value={label}>
                {label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </div>
      )}
    </Tabs.Root>
  );
}

type MobileMenuProps = {
  /** The same Sidebar.Root the wide layout shows. */
  sidebar: ReactNode;
};

/**
 * Phones: a "Menu" pill at the bottom, in reach of the thumb, that grows into a floating panel of
 * every destination, one Sidebar.Group per tab. Choosing a page or tapping outside shrinks it back.
 */
export function MobileMenu({ sidebar }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  // Closing plays the opening backwards: the dialog stays open until the surface is a pill again.
  const [isClosing, setIsClosing] = useState(false);
  const isReduced = useReducedMotion() === true;
  const popupRef = useRef<HTMLDivElement>(null);

  const close = () => {
    if (isReduced) {
      setIsOpen(false);
      return;
    }
    setIsClosing(true);
  };

  return (
    <BaseDialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (open) {
          setIsClosing(false);
          setIsOpen(true);
          return;
        }
        close();
      }}
    >
      <BaseDialog.Trigger className="fixed inset-x-0 bottom-floating z-40 mx-auto h-12 w-32 rounded-full outline-accent-solid select-none focus-visible:outline-2 focus-visible:outline-offset-2 md:hidden">
        {/* The surface leaves the pill while the panel holds it: Motion morphs one into the other. */}
        {(!isOpen || isClosing) && (
          <m.span
            layoutId={SURFACE_ID}
            transition={isClosing ? CLOSE_TRANSITION : spring.slow}
            style={{ borderRadius: tokenPx("--spacing", 6) }}
            onLayoutAnimationComplete={() => {
              if (isClosing) {
                setIsClosing(false);
                setIsOpen(false);
              }
            }}
            className="absolute inset-0 bg-surface shadow-popover"
          />
        )}
        {/* Beside the surface, not inside it: text inside would stretch with the morph. */}
        <m.span
          initial={false}
          // Back only once the surface is a pill again, as it left before the surface grew.
          animate={{ opacity: isOpen ? 0 : 1 }}
          transition={isOpen ? spring.fast.exit : spring.moderate}
          className="relative flex h-full items-center justify-center gap-2 text-body font-medium"
        >
          <Icon icon={MenuIcon} />
          Menu
        </m.span>
      </BaseDialog.Trigger>
      <BaseDialog.Portal>
        {/* Catches the tap outside without dimming the page: the panel is small and in reach. */}
        <BaseDialog.Backdrop className="fixed inset-0 z-40 md:hidden" />
        <BaseDialog.Popup
          ref={popupRef}
          // Focus lands on the current page's link (or the first one), not on the panel around it.
          initialFocus={() =>
            popupRef.current?.querySelector<HTMLElement>(
              '[role="tabpanel"]:not([hidden]) a[aria-current="page"], [role="tabpanel"]:not([hidden]) a',
            ) ?? true
          }
          className="fixed inset-x-3 bottom-floating z-50 mx-auto max-w-sm outline-none md:hidden"
        >
          {!isClosing && (
            <m.span
              layoutId={SURFACE_ID}
              transition={spring.slow}
              style={{ borderRadius: tokenPx("--radius-xl") }}
              className="absolute inset-0 bg-surface shadow-popover"
            />
          )}
          {/* The items run with the surface: in from the bottom as it grows, out from the top as it shrinks. */}
          <div className="relative pb-2">
            <MenuPanel
              sidebar={sidebar}
              phase={isClosing ? "closing" : "opening"}
              onNavigate={close}
            />
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
