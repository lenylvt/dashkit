type LiveRegionProps = {
  /** polite (default) waits for the reader to pause; assertive interrupts, for urgent errors only. */
  urgency?: "polite" | "assertive";
  /** The message to announce; empty when there is nothing to say. */
  children: string;
};

/**
 * Announces a change to screen readers without showing anything. Keep it mounted and change its
 * text: a region that appears with its message already inside is not read.
 */
export function LiveRegion({ urgency = "polite", children }: LiveRegionProps) {
  return (
    <span role={urgency === "assertive" ? "alert" : "status"} className="sr-only">
      {children}
    </span>
  );
}
