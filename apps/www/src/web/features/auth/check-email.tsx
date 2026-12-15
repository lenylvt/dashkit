import { useState } from "react";

import { MailIcon } from "@/web/design-system/foundations/icons";
import { FocusedPage } from "@/web/design-system/molecules/focused-page";
import { Banner } from "@/web/design-system/primitives/banner";
import { Button } from "@/web/design-system/primitives/button";
import { useDashKit } from "@/web/dashkit/dashkit-context";

type CheckEmailProps = {
  email: string;
  /** Why the last send failed, if it did. */
  error: string | null;
  /** Sends the link again; resolves whether it went. */
  onResend: () => Promise<boolean>;
  onChangeEmail: () => void;
};

/**
 * After a link is sent: where to look and for how long. The page never says whether the email has
 * an account, so nobody learns who does by trying addresses.
 */
export function CheckEmail({ email, error, onResend, onChangeEmail }: CheckEmailProps) {
  const { name, icon } = useDashKit();
  const [resendStatus, setResendStatus] = useState<"idle" | "pending" | "success">("idle");

  const resend = async () => {
    setResendStatus("pending");
    setResendStatus((await onResend()) ? "success" : "idle");
  };

  return (
    <FocusedPage
      icon={icon}
      title="Check your email"
      description={`If ${email} has access to ${name}, a sign-in link is on its way. It works once, for 10 minutes.`}
      footer="Nothing after a few minutes? Look in spam, or ask an admin whether you’re invited."
    >
      <div className="flex flex-col gap-2">
        {error !== null && <Banner tone="danger" title={error} />}
        <Button
          icon={MailIcon}
          status={resendStatus}
          pendingLabel="Sending…"
          successLabel="Sent again"
          onClick={() => void resend()}
          className="w-full"
        >
          Send another link
        </Button>
        <Button variant="ghost" onClick={onChangeEmail} className="w-full">
          Use another email
        </Button>
      </div>
    </FocusedPage>
  );
}
