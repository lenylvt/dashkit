import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { IconButton } from "./icon-button";
import type { IconGlyph } from "./icon";
import { Tooltip } from "./tooltip";

type RootProps = { label: string; children: ReactNode; className?: string };

/** One tab stop for the whole bar; arrow keys move between its controls. */
function Root({ label, children, className }: RootProps) {
  return (
    <BaseToolbar.Root
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full bg-surface p-1 shadow-border pointer-coarse:gap-2",
        className,
      )}
    >
      {children}
    </BaseToolbar.Root>
  );
}

type ButtonProps = Omit<
  ComponentProps<typeof BaseToolbar.Button>,
  "className" | "render" | "children"
> & {
  icon: IconGlyph;
  /** What it does, shown in a tooltip and announced. */
  label: string;
};

function Button({ icon, label, ...props }: ButtonProps) {
  return (
    <Tooltip label={label}>
      <BaseToolbar.Button {...props} render={<IconButton icon={icon} label={label} />} />
    </Tooltip>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <BaseToolbar.Group aria-label={label} className="flex items-center gap-0.5">
      {children}
    </BaseToolbar.Group>
  );
}

function Separator() {
  return <BaseToolbar.Separator className="mx-1 h-4 w-px bg-selected" />;
}

/**
 * A row of actions on one object (an editor's formatting, a selection's actions). Assemble
 * Toolbar.Root > Toolbar.Button, Toolbar.Group, Toolbar.Separator.
 */
export const Toolbar = { Root, Button, Group, Separator };
