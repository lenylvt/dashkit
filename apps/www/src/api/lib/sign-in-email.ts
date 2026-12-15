import type { Mail } from "./mail";

const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * The sign-in link email. Plain on purpose: one sentence, one link, why it came, so it reads
 * the same in every client and never looks like the phishing it fights.
 */
export function signInEmail({ to, url, appName }: { to: string; url: string; appName: string }) {
  const subject = `Sign in to ${appName}`;
  const text = [
    `Open this link to sign in to ${appName}. It works once, for the next 10 minutes:`,
    "",
    url,
    "",
    `You got this email because someone asked to sign in as ${to}. If it wasn’t you, ignore it.`,
  ].join("\n");
  const html = [
    `<p>Open this link to sign in to ${escapeHtml(appName)}. It works once, for the next 10 minutes:</p>`,
    `<p><a href="${escapeHtml(url)}">Sign in to ${escapeHtml(appName)}</a></p>`,
    `<p>You got this email because someone asked to sign in as ${escapeHtml(to)}. If it wasn’t you, ignore it.</p>`,
  ].join("");
  return { to, subject, text, html } satisfies Mail;
}
