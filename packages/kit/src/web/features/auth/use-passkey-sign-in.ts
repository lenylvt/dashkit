import { useEffect, useEffectEvent, useState } from "react";

import { authClient } from "@/web/lib/auth";

// The person closed the system prompt: nothing went wrong, so nothing to say.
const CANCELLED = "AUTH_CANCELLED";

const canUsePasskeys = () => typeof window !== "undefined" && "PublicKeyCredential" in window;

/**
 * Passkey sign-in for the sign-in page: a button that opens the system prompt, and the email
 * field's autofill offering saved passkeys (conditional mediation) where the browser has it.
 */
export function usePasskeySignIn({
  onSignedIn,
  onError,
}: {
  onSignedIn: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [isPending, setIsPending] = useState(false);
  const isSupported = canUsePasskeys();

  const finish = async (error: { code?: string; message?: string } | null) => {
    if (error === null) {
      await onSignedIn();
    } else if (error.code !== CANCELLED) {
      onError(error.message ?? "Couldn’t sign in with that passkey. Try an email link instead.");
    }
  };
  // The autofill offer lives as long as the page; it reads the latest callbacks when it resolves.
  const finishFromAutofill = useEffectEvent(finish);

  useEffect(() => {
    let isActive = true;
    const offerInAutofill = async () => {
      if (!canUsePasskeys() || !(await PublicKeyCredential.isConditionalMediationAvailable())) {
        return;
      }
      const { error } = await authClient.signIn.passkey({ autoFill: true });
      if (isActive) {
        await finishFromAutofill(error);
      }
    };
    void offerInAutofill();
    return () => {
      isActive = false;
    };
  }, []);

  const signIn = async () => {
    setIsPending(true);
    const { error } = await authClient.signIn.passkey();
    setIsPending(false);
    await finish(error);
  };

  return { isSupported, isPending, signIn };
}
