import { useEffect, useState } from "react";

import { Button } from "@/web/design-system/primitives/button";
import { Reveal } from "@/web/design-system/primitives/reveal";

import { PeopleSummary, PeopleSummarySkeleton } from "./people-summary";

// Stands in for a request, so the gallery shows the skeleton, then the reveal.
const SIMULATED_REQUEST_MS = 1500;

/** The loading state played for real: skeletons, then the content cross-fades in place. */
export function LoadingDemo() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      return;
    }
    const timeout = setTimeout(() => setIsLoading(false), SIMULATED_REQUEST_MS);
    return () => clearTimeout(timeout);
  }, [isLoading]);

  return (
    <div className="flex flex-col items-start gap-4">
      <Reveal isLoading={isLoading} label="Loading people" skeleton={<PeopleSummarySkeleton />}>
        <PeopleSummary />
      </Reveal>
      <Button
        status={isLoading ? "pending" : "idle"}
        pendingLabel="Loading…"
        onClick={() => setIsLoading(true)}
      >
        Load people again
      </Button>
    </div>
  );
}
