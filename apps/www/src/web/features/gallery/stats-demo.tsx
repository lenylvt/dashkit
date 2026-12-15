import { useState } from "react";

import { StatCard } from "@/web/design-system/molecules/stat-card";
import { Button } from "@/web/design-system/primitives/button";

// Stands in for a request: the cards show their skeleton, then the new numbers cross-fade in.
const FAKE_LATENCY_MS = 900;

/** Three key numbers, refreshed on demand to show loading and the digits that change. */
export function StatsDemo() {
  const [isLoading, setIsLoading] = useState(false);
  const [round, setRound] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Active readers"
          value={1299 + round * 3}
          change={{ value: 0.124, period: "vs last week" }}
          isLoading={isLoading}
        />
        <StatCard
          label="Revenue"
          value={48_250 + round * 125}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          change={{ value: 0.031, period: "vs last month" }}
          isLoading={isLoading}
        />
        <StatCard
          label="Failed publishes"
          value={7 + (round % 3)}
          change={{ value: 0.4, period: "vs last week" }}
          goodDirection="down"
          isLoading={isLoading}
        />
      </div>
      <Button
        variant="ghost"
        className="self-start"
        onClick={() => {
          setIsLoading(true);
          setTimeout(() => {
            setRound((previous) => previous + 1);
            setIsLoading(false);
          }, FAKE_LATENCY_MS);
        }}
      >
        Refresh numbers
      </Button>
    </div>
  );
}
