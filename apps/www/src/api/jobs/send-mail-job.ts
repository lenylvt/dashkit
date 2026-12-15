import { z } from "zod";

import { defineJob } from "../lib/jobs";
import { sendMail } from "../lib/mail";

/** An email sent from the queue: a slow or failing mail service never holds up a response. */
export const sendMailJob = defineJob({
  schema: z.object({
    to: z.email(),
    subject: z.string().min(1),
    text: z.string().min(1),
    html: z.string().min(1),
  }),
  run: (mail, env) => sendMail(env, mail),
});
