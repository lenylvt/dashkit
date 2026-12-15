import { useState } from "react";

import { Badge } from "@/web/design-system/primitives/badge";
import { Turnstile } from "@/web/design-system/primitives/turnstile";

// Cloudflare's public test key: the check always passes and stays in view.
const TEST_SITE_KEY = "1x00000000000000000000AA";

/** The bot check as a public form shows it, with the state of its proof. */
export function TurnstileDemo() {
  const [token, setToken] = useState<string | undefined>(undefined);
  return (
    <div className="flex flex-col items-start gap-3">
      <Turnstile siteKey={TEST_SITE_KEY} action="gallery" appearance="always" onToken={setToken} />
      <Badge variant={token === undefined ? "neutral" : "accent"}>
        {token === undefined ? "Waiting for the check" : "Verified, ready to send"}
      </Badge>
    </div>
  );
}
