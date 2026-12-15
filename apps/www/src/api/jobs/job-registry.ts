import { sendMailJob } from "./send-mail-job";

/**
 * Every job the queue runs, by the name `enqueue` takes. Add a job: write it with defineJob in
 * its own file, then name it here. Renaming one strands the messages already queued under the
 * old name, so keep the old name until they have run.
 */
export const JOBS = {
  "send-mail": sendMailJob,
};

export type JobName = keyof typeof JOBS;
