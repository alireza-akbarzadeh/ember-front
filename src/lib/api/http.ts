import "server-only";

import { env } from "@/lib/env";

import { ApiError, kindFromStatus, type ApiErrorBody } from "./errors";

/**
 * The single place this app talks to the NestJS backend.
 *
 * `server-only` is the load-bearing line: it makes importing this module from
 * a Client Component a build error rather than a bundle that ships access
 * tokens to the browser. Nothing here reaches the client, so the whole layer
 * — plus `zod` schemas, retry logic and error mapping — costs 0 bytes of
 * client JavaScript.
 *
 * Native `fetch` rather than a client library: Next.js patches `fetch` to add
 * request deduplication and the data cache, both of which an `axios` instance
 * would silently opt out of.
 */

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export type QueryValue = string | number | boolean | undefined | null | (string | number)[];
export type QueryParams = Record<string, QueryValue>;

/**
 * How a GET participates in the Next.js data cache.
 *
 * - `"no-store"` — always hits the backend. The correct default for anything
 *   user-scoped: a cached cart is one user seeing another's basket.
 * - `{ revalidate, tags }` — shared, cacheable public data. Tags let a
 *   mutation invalidate exactly the affected reads via `revalidateTag`.
 */
export type CachePolicy = "no-store" | { revalidate: number; tags?: string[] };

export interface RequestOptions {
  method?: HttpMethod;
  query?: QueryParams;
  /** Serialised as JSON. Omit for GET/DELETE. */
  body?: unknown;
  /** Bearer token. Callers get this from the session, never from a component. */
  token?: string;
  /** Ignored for non-GET requests, which are never cached. */
  cache?: CachePolicy;
  signal?: AbortSignal;
  /**
   * Extra attempts after a network failure or 503/504. Only ever applied to
   * idempotent methods — retrying a POST can double-charge a customer.
   */
  retries?: number;
}

/** Next.js augments `RequestInit`; declaring the shape keeps this file honest. */
interface NextRequestInit extends RequestInit {
  next?: { revalidate?: number | false; tags?: string[] };
}

const IDEMPOTENT: ReadonlySet<HttpMethod> = new Set<HttpMethod>(["GET", "PUT", "DELETE"]);
const RETRY_BASE_DELAY_MS = 150;

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  const url = buildUrl(path, options.query);

  const maxAttempts = 1 + (IDEMPOTENT.has(method) ? (options.retries ?? 1) : 0);

  let lastError: ApiError | undefined;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await send<T>(url, method, options);
    } catch (error) {
      if (!(error instanceof ApiError) || !error.isRetryable) throw error;

      lastError = error;

      // Exponential backoff. A backend that is briefly overloaded recovers
      // faster if the retries do not all arrive at once.
      if (attempt < maxAttempts - 1) {
        await delay(RETRY_BASE_DELAY_MS * 2 ** attempt);
      }
    }
  }

  throw lastError ?? new ApiError({ status: 0, messages: ["Request failed"], kind: "network" });
}

async function send<T>(url: string, method: HttpMethod, options: RequestOptions): Promise<T> {
  const headers = new Headers({ accept: "application/json" });

  if (options.token) headers.set("authorization", `Bearer ${options.token}`);

  const hasBody = options.body !== undefined && method !== "GET";
  if (hasBody) headers.set("content-type", "application/json");

  const init: NextRequestInit = {
    method,
    headers,
    body: hasBody ? JSON.stringify(options.body) : undefined,
    signal: withTimeout(options.signal),
    ...cacheInit(method, options.cache),
  };

  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (cause) {
    // Covers DNS failures, connection refused, and the abort fired by our own
    // timeout. All of them mean the backend never answered.
    throw new ApiError({
      status: 0,
      kind: "network",
      messages: [
        isAbort(cause)
          ? `Request to ${method} ${redact(url)} timed out after ${env.API_TIMEOUT_MS}ms`
          : `Request to ${method} ${redact(url)} failed`,
      ],
      cause,
    });
  }

  if (!response.ok) throw await toApiError(response, url);

  return (await parseBody(response)) as T;
}

/**
 * A `no-store` GET and any mutation must never be served from — or written to
 * — the data cache. Anything else is opting a user's private data into a
 * shared cache, which is a data-leak bug rather than a performance one.
 */
function cacheInit(method: HttpMethod, policy: CachePolicy = "no-store"): NextRequestInit {
  if (method !== "GET" || policy === "no-store") return { cache: "no-store" };

  return { next: { revalidate: policy.revalidate, tags: policy.tags } };
}

function withTimeout(caller?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(env.API_TIMEOUT_MS);
  return caller ? AbortSignal.any([caller, timeout]) : timeout;
}

async function toApiError(response: Response, url: string): Promise<ApiError> {
  const body = await parseBody(response);
  const status = response.status;

  return new ApiError({
    status,
    kind: kindFromStatus(status),
    messages: extractMessages(body, response.statusText),
    path: redact(url),
  });
}

/**
 * The backend's exception filter always answers JSON, but a failure *in front*
 * of it — a proxy 502, a body-size rejection — may not. Falling back to the
 * status text keeps a parse failure from masking the real error.
 */
function extractMessages(body: unknown, statusText: string): string[] {
  if (typeof body === "object" && body !== null && "message" in body) {
    const { message } = body as ApiErrorBody;
    if (Array.isArray(message)) return message.length > 0 ? message : [statusText];
    if (typeof message === "string" && message) return [message];
  }

  if (typeof body === "string" && body.trim()) return [body.trim()];

  return [statusText || "Request failed"];
}

async function parseBody(response: Response): Promise<unknown> {
  // 204 is the documented answer to DELETE /cart, logout and friends.
  if (response.status === 204 || response.headers.get("content-length") === "0") return undefined;

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response.text();

  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function buildUrl(path: string, query?: QueryParams): string {
  const url = new URL(`${env.API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`);

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") continue;

    // Repeated keys, not a comma-joined string: the backend accepts both, but
    // `?cuisine=a&cuisine=b` survives a value that itself contains a comma.
    if (Array.isArray(value)) {
      for (const entry of value) url.searchParams.append(key, String(entry));
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

/**
 * Error messages surface in server logs and, for 4xx, in the UI. Query strings
 * can carry coordinates and search terms, so only the path is ever quoted.
 */
function redact(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
