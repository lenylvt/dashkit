import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { cn } from "../foundations/cn";
import { formatNumber } from "../foundations/format-number";
import { contentSwapVariants } from "../foundations/content-swap";
import { spring } from "../foundations/springs";
import { useMeasure } from "../foundations/use-measure";
import { Button } from "../primitives/button";
import { Dialog } from "../primitives/dialog";
import { LiveRegion } from "../primitives/live-region";

/** One step of a StepDialog. */
export type Step = {
  id: string;
  title: string;
  description?: string;
  content: ReactNode;
};

type StepDialogProps = {
  /** The Button that opens the flow. */
  trigger: ReactElement;
  steps: ReadonlyArray<Step>;
  /** The last button, saying what the flow does ("Create project"); every other step says Continue. */
  submitLabel: string;
  onSubmit: () => void;
  /** Called as the flow opens and closes, so a feature can reset what the steps hold. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Checked on Continue: false keeps the step, which shows its own errors. */
  canLeaveStep?: (stepId: string) => boolean;
};

/**
 * A task in a few steps inside one Dialog: the step's title and content crossing over in place
 * while the height follows it, then where you are (a dot per step, "2 of 3") beside Back and
 * Continue, the same label to the end, then the submit label. Closing it starts over next time.
 */
export function StepDialog({
  trigger,
  steps,
  submitLabel,
  onSubmit,
  onOpenChange,
  canLeaveStep,
}: StepDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [measureRef, bounds] = useMeasure<HTMLDivElement>();
  const isReduced = useReducedMotion() === true;
  const step = steps[index];
  const isLast = index === steps.length - 1;

  if (!step) {
    return null;
  }

  const goTo = (next: number) => {
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  };

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        onOpenChange?.(open);
        if (!open) {
          setIndex(0);
        }
      }}
    >
      <Dialog.Trigger>{trigger}</Dialog.Trigger>
      <Dialog.Popup>
        {/* The height follows the step, measured inside, so the footer slides instead of jumping. */}
        {/* The clip leaves 8px around the content, so focus rings (4px out) at its edges stay whole. */}
        <m.div
          className="-m-2 overflow-clip"
          initial={false}
          animate={{ height: bounds.height > 0 ? bounds.height : "auto" }}
          transition={isReduced ? { duration: 0 } : spring.slow}
        >
          <div ref={measureRef} className="p-2">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <m.div
                key={step.id}
                custom={direction}
                variants={contentSwapVariants(isReduced)}
                initial="enter"
                animate="center"
                exit="exit"
                transition={spring.moderate}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-2">
                  <Dialog.Title>{step.title}</Dialog.Title>
                  {step.description !== undefined && (
                    <p className="text-body break-words text-secondary-foreground text-pretty">
                      {step.description}
                    </p>
                  )}
                </div>
                {step.content}
              </m.div>
            </AnimatePresence>
          </div>
        </m.div>
        <LiveRegion>{`Step ${formatNumber(index + 1)} of ${formatNumber(steps.length)}: ${step.title}`}</LiveRegion>
        {/* Where you are sits with the buttons that move you: dots on the start side, actions at the end. */}
        <div className="mt-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div aria-hidden className="flex items-center gap-1">
              {steps.map((item, itemIndex) => (
                <span
                  key={item.id}
                  className={cn(
                    "size-1.5 rounded-full transition-colors duration-(--duration-moderate) ease-out",
                    itemIndex <= index ? "bg-accent-solid" : "bg-control-off",
                  )}
                />
              ))}
            </div>
            <span className="text-caption text-tertiary-foreground tabular-nums">
              {formatNumber(index + 1)} of {formatNumber(steps.length)}
            </span>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {index > 0 ? (
              <Button variant="ghost" onClick={() => goTo(index - 1)}>
                Back
              </Button>
            ) : (
              <Dialog.Close>
                <Button variant="ghost">Cancel</Button>
              </Dialog.Close>
            )}
            <Button
              variant="primary"
              onClick={() => {
                if (canLeaveStep && !canLeaveStep(step.id)) {
                  return;
                }
                if (isLast) {
                  onSubmit();
                  setIsOpen(false);
                  setIndex(0);
                  return;
                }
                goTo(index + 1);
              }}
            >
              {isLast ? submitLabel : "Continue"}
            </Button>
          </div>
        </div>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
