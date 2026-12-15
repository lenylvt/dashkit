import type { z } from "zod";

import type { welcomeParamsSchema } from "../classes/welcome-workflow";

type WelcomeWorkflows = Cloudflare.Exports["WelcomeWorkflow"];

/**
 * Starts the welcome emails for a new account. The instance id is the account's, so calling it
 * twice for one account fails instead of sending everything twice.
 */
export async function startWelcome(
  workflows: WelcomeWorkflows,
  account: { id: string } & z.input<typeof welcomeParamsSchema>,
) {
  const instance = await workflows.create({
    id: `welcome-${account.id}`,
    params: { email: account.email, name: account.name },
  });
  return instance.id;
}
