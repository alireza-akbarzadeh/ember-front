/**
 * Post-sign-in destination validation.
 *
 * `?next=` is attacker-controllable — it arrives in a URL anyone can send. An
 * unvalidated value turns the sign-in page into an open redirect, which lends
 * this domain's credibility to whatever it points at: the victim sees a real
 * `ember` link, signs in, and is handed to a copy of the site.
 *
 * Only same-origin *paths* pass. Rejected: absolute URLs (`https://evil.test`),
 * protocol-relative ones (`//evil.test`, which browsers treat as absolute),
 * backslash variants that some parsers normalise to slashes, and anything that
 * is not a string.
 *
 * Shared rather than duplicated: the page uses it to redirect an
 * already-signed-in visitor, and the Server Action uses it again on submit.
 * Two copies would eventually disagree.
 */
export function safeRedirectPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || value.length === 0) return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;

  return value;
}
