/** One email: text for every client, HTML for the ones that show it. */
export type Mail = { to: string; subject: string; text: string; html: string };

/**
 * Sends an email through Cloudflare Email Service (the EMAIL binding), from MAIL_FROM with the
 * product's name. In local dev the binding writes the email to a file and logs where.
 */
export async function sendMail(env: Env, mail: Mail) {
  await env.EMAIL.send({ from: { email: env.MAIL_FROM, name: env.APP_NAME }, ...mail });
}
