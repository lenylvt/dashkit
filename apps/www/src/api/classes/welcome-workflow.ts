import { WorkflowEntrypoint } from "cloudflare:workers";
import type { WorkflowEvent, WorkflowStep } from "cloudflare:workers";
import { z } from "zod";

import { sendMail } from "../lib/mail";

export const welcomeParamsSchema = z.object({ email: z.email(), name: z.string().min(1) });

const escapeHtml = (text: string) =>
  text.replaceAll(/[&<>"']/g, (character) => `&#${character.codePointAt(0)};`);

// A step that throws is tried again: a mail outage delays the email, it does not lose it.
const MAIL_STEP = {
  retries: { limit: 5, delay: "1 minute", backoff: "exponential" },
  timeout: "1 minute",
} as const;

/**
 * Welcomes a new person over a day: an email now, tips a day later. Each step runs once even if
 * the Worker restarts in between; the sleep costs nothing while it waits. Start it with
 * startWelcome (src/api/lib/workflows.ts) after an account is created.
 */
export class WelcomeWorkflow extends WorkflowEntrypoint<Env, z.input<typeof welcomeParamsSchema>> {
  override async run(
    event: WorkflowEvent<z.input<typeof welcomeParamsSchema>>,
    step: WorkflowStep,
  ) {
    const { email, name } = welcomeParamsSchema.parse(event.payload);
    const app = this.env.APP_NAME;

    await step.do("send the welcome email", MAIL_STEP, async () => {
      await sendMail(this.env, {
        to: email,
        subject: `Welcome to ${app}`,
        text: `Hi ${name},\n\nYour account is ready. Sign in any time with a link sent to this address.`,
        html: `<p>Hi ${escapeHtml(name)},</p><p>Your account is ready. Sign in any time with a link sent to this address.</p>`,
      });
    });

    await step.sleep("wait a day", "1 day");

    await step.do("send the tips email", MAIL_STEP, async () => {
      await sendMail(this.env, {
        to: email,
        subject: `Three things to try in ${app}`,
        text: "Press ⌘K to reach anything, add a passkey in your account to sign in without email, and invite your team from Settings.",
        html: "<p>Press ⌘K to reach anything, add a passkey in your account to sign in without email, and invite your team from Settings.</p>",
      });
    });
  }
}
