import type { ApiErrorBody, ApiErrorKind } from "./errors";
import { kindFromStatus } from "./errors";

/**
 * The browser's half of the API layer.
 *
 * Safe to import from Client Components — and the *only* API module that is.
 * It never sees a token: it calls this app's own Route Handlers on the same
 * origin, and the session cookie rides along automatically because it is
 * `httpOnly` and same-site. The Bearer header is added server-side.
 *
 * Consequences worth knowing:
 * - No backend origin in the bundle, so no CORS entry for browsers.
 * - No credentials in `localStorage` for an XSS to walk off with.
 * - This is roughly 40 lines of shipped JavaScript. An HTTP client library
 *   here would be ~10 KB gzipped for the same behaviour.
 */

/** The client-side twin of `ApiError`, without the server-only dependencies. */
export class BrowserApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  readonly messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages[0] ?? "Request failed");
    this.name = "BrowserApiError";
    this.status = status;
    this.kind = status === 0 ? "network" : kindFromStatus(status);
    this.messages = messages;
  }
}

export interface BrowserRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | (string | number)[]>;
  signal?: AbortSignal;
}

/**
 * Calls a Route Handler under `/api`.
 *
 * Pass the `signal` TanStack Query hands your query function: without it, a
 * user typing in a search box leaves one in-flight request per keystroke, and
 * whichever resolves last wins regardless of what was typed.
 */
export async function browserFetch<T>(
  path: string,
  options: BrowserRequestOptions = {},
): Promise<T> {
  const url = new URL(`/api/${path.replace(/^\//, "")}`, window.location.origin);

  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      for (const entry of value) url.searchParams.append(key, String(entry));
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  const hasBody = options.body !== undefined;

  let response: Response;

  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers: hasBody ? { "content-type": "application/json" } : undefined,
      body: hasBody ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (cause) {
    // An aborted request is the caller's own doing — usually a superseded
    // query — and must propagate as-is so TanStack Query can ignore it rather
    // than render it as a failure.
    if (cause instanceof DOMException && cause.name === "AbortError") throw cause;
    throw new BrowserApiError(0, ["We couldn't reach the server."]);
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    const message = body?.message;

    throw new BrowserApiError(
      response.status,
      Array.isArray(message) ? message : [message ?? "Request failed"],
    );
  }

  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}
