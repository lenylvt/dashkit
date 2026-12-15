import type { ReactNode } from "react";

import { cn } from "../foundations/cn";
import { AlertIcon, CloseIcon, InfoIcon, SuccessIcon, WarningIcon } from "../foundations/icons";
import { Card } from "./card";
import { Icon } from "./icon";
import type { IconGlyph } from "./icon";
import { IconButton } from "./icon-button";

// The icon carries the tone in shape and color, so color is never the only signal.
const TONES = {
  info: { icon: InfoIcon, color: "text-accent-text" },
  success: { icon: SuccessIcon, color: "text-success-text" },
  warning: { icon: WarningIcon, color: "text-warning-text" },
  danger: { icon: AlertIcon, color: "text-danger-text" },
} as const satisfies Record<string, { icon: IconGlyph; color: string }>;

type BannerProps = {
  tone?: keyof typeof TONES;
  /** What is true now, in one line ("Your trial ends in 3 days"). */
  title: string;
  /** What it means or what to do. */
  description?: string;
  /** One or two Buttons that resolve it. */
  action?: ReactNode;
  /** Shows a close button; omit for a banner that stays until its cause is fixed. */
  onDismiss?: () => void;
  /** Placement only. */
  className?: string;
};

/**
 * A message that stays in the page about its state: info, success, warning or danger. For the
 * outcome of an action the user just took, use a Toast.
 */
export function Banner({
  tone = "info",
  title,
  description,
  action,
  onDismiss,
  className,
}: BannerProps) {
  return (
    // A status region: a banner that appears after load (a failed sync) is announced, politely.
    // It is a Card, so it shares the surface, ring and radii of every other card.
    <div role="status" className={className}>
      <Card.Root>
        <Card.Panel padding="compact" className="flex items-start gap-3">
          <span className={cn("flex h-5 shrink-0 items-center", TONES[tone].color)}>
            <Icon icon={TONES[tone].icon} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-body font-medium break-words text-pretty">{title}</p>
            {description !== undefined && (
              <p className="text-body break-words text-secondary-foreground text-pretty">
                {description}
              </p>
            )}
            {action !== undefined && <div className="mt-2 flex flex-wrap gap-2">{action}</div>}
          </div>
          {onDismiss && (
            <IconButton
              icon={CloseIcon}
              label={`Dismiss: ${title}`}
              onClick={onDismiss}
              className="-my-2 -me-2"
            />
          )}
        </Card.Panel>
      </Card.Root>
    </div>
  );
}
