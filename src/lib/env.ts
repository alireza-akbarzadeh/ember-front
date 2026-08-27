import "server-only";

import { z } from "zod";

/**
 * Server-side environment, validated once at module load.
 *
 * Failing here — at boot, with the offending variable named — is far cheaper
 * than discovering a missing `API_URL` as a `fetch failed` inside a request
 * three screens into the app. Nothing in this file is `NEXT_PUBLIC_`, so none
 * of it can reach the browser bundle.
 */
/**
 * Every variable is prefixed `EMBER_`.
 *
 * Not decoration: a bare `API_TIMEOUT_MS` collides with whatever else happens
 * to be exported in a developer's shell or a CI image, and the failure mode is
 * a build that dies on a value this app never set. The prefix makes the app's
 * configuration its own.
 */
const schema = z.object({
  /**
   * Origin *and* prefix of the NestJS API. The backend mounts everything
   * under `/api` (see `app.setup.ts`), so the prefix lives here rather than
   * being re-typed at every call site.
   */
  EMBER_API_URL: z.url().default("http://localhost:3000/api"),

  /**
   * Upper bound on a single upstream call. Without it a hung backend holds a
   * Next.js render worker open until the platform kills it.
   */
  EMBER_API_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(60_000).default(10_000),

  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

function load() {
  // Keys are read one at a time rather than handing the schema `process.env`
  // wholesale: bundlers replace `process.env.X` with a literal but do not
  // guarantee the object is enumerable, so spreading it can silently yield
  // nothing outside the Node.js server runtime.
  const parsed = schema.safeParse({
    EMBER_API_URL: process.env.EMBER_API_URL,
    EMBER_API_TIMEOUT_MS: process.env.EMBER_API_TIMEOUT_MS,
    NODE_ENV: process.env.NODE_ENV,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  return {
    API_URL: parsed.data.EMBER_API_URL,
    API_TIMEOUT_MS: parsed.data.EMBER_API_TIMEOUT_MS,
    NODE_ENV: parsed.data.NODE_ENV,
  } as const;
}

export const env = load();

/** Cookies must only carry the `Secure` attribute where TLS actually exists. */
export const isProduction = env.NODE_ENV === "production";
