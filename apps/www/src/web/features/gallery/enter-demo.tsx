import { useState } from "react";

import { Button } from "@/web/design-system/primitives/button";
import { Enter } from "@/web/design-system/primitives/enter";

/** Split and stagger: the headline word by word, then the description, then each button. */
export function EnterDemo() {
  const [replayCount, setReplayCount] = useState(0);
  return (
    <div className="flex flex-col items-start gap-6">
      {/* A new key remounts the hero, so its entrance plays again. */}
      <div key={replayCount} className="flex flex-col items-start gap-3">
        <h3 className="text-title font-semibold text-balance">
          <Enter.Words text="Ship pages your team can trust" />
        </h3>
        <Enter.Group order={2}>
          <p className="text-body text-secondary-foreground text-pretty">
            Drafts, reviews and history in one place.
          </p>
        </Enter.Group>
        <div className="flex flex-wrap gap-2">
          <Enter.Group order={3}>
            <Button variant="primary">Create page</Button>
          </Enter.Group>
          <Enter.Group order={4}>
            <Button>Read the guide</Button>
          </Enter.Group>
        </div>
      </div>
      <Button variant="ghost" onClick={() => setReplayCount(replayCount + 1)}>
        Replay entrance
      </Button>
    </div>
  );
}
