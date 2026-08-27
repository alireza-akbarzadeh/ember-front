/**
 * Error handling for the API layer.
 *
 * Deliberately free of `server-only`: `ApiError` is thrown on the server, but
 * the *serialisable* shapes below (`ActionResult`, `FieldErrors`) cross the
 * Server Action boundary into Client Components. Class instances do not
 * survive that boundary — plain objects do.
 */

/**
 * The envelope produced by the backend's `AllExceptionsFilter`. `message` is
 * an array when the failure came from the global `ValidationPipe` (one entry
 * per rejected constraint) and a string otherwise.
 */
export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
  timestamp?: string;
  path?: string;
}

/** Failure categories the UI actually branches on. */
export type ApiErrorKind =
  | "validation" // 400/422 — the submitted data is wrong
  | "unauthorized" // 401 — no valid session
  | "forbidden" // 403 — signed in, not allowed
  | "not_found" // 404
  | "conflict" // 409 — e.g. email already registered
  | "rate_limited" // 429 — the backend throttles credentials tightly
  | "server" // 5xx
  | "network" // never reached the backend, or timed out
  | "unknown";

export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  /** Every message the backend returned, normalised to an array. */
  readonly messages: string[];
  readonly path?: string;

  constructor(init: {
    status: number;
    messages: string[];
    kind?: ApiErrorKind;
    path?: string;
    cause?: unknown;
  }) {
    super(init.messages[0] ?? "Request failed", { cause: init.cause });
    this.name = "ApiError";
    this.status = init.status;
    this.messages = init.messages;
    this.kind = init.kind ?? kindFromStatus(init.status);
    this.path = init.path;
  }

  /**
   * Whether re-issuing the exact same request could plausibly succeed. Only
   * ever consulted for idempotent methods — retrying a POST that already
   * created an order is worse than failing.
   */
  get isRetryable(): boolean {
    return this.kind === "network" || this.status === 503 || this.status === 504;
  }
}

export function kindFromStatus(status: number): ApiErrorKind {
  if (status === 400 || status === 422) return "validation";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "server";
  return "unknown";
}

/** Narrow an `unknown` catch binding without `instanceof` failing across bundles. */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Copy suitable for showing a user.
 *
 * 5xx bodies are already sanitised by the backend's exception filter, but they
 * still describe *our* failure rather than anything the user can act on, so
 * they are replaced wholesale. Everything below 500 is a client-fixable
 * problem the backend wrote a deliberate message for.
 */
export function userMessage(error: unknown): string {
  if (!isApiError(error)) return "Something went wrong. Please try again.";

  switch (error.kind) {
    case "network":
      return "We couldn't reach the server. Check your connection and try again.";
    case "server":
      return "Something went wrong on our end. Please try again in a moment.";
    case "rate_limited":
      return "Too many attempts. Please wait a minute and try again.";
    default:
      return error.messages.join(" ");
  }
}

/** Per-field messages, keyed by the field name the backend used. */
export type FieldErrors = Record<string, string[]>;

/**
 * The one shape every Server Action returns.
 *
 * Actions never throw across the boundary for *expected* failures: a thrown
 * error in production is replaced by React with an opaque digest, which loses
 * exactly the validation detail the form needs.
 */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; message: string; fields?: FieldErrors; kind: ApiErrorKind };

export function actionOk<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

/**
 * Turn any thrown value into the serialisable failure shape.
 *
 * `class-validator` emits messages like `"password must be longer than or
 * equal to 10 characters"` — the leading token is the property name, which is
 * enough to attach the message to the right input without the backend needing
 * a bespoke error format.
 */
export function actionError(error: unknown, knownFields?: readonly string[]): ActionResult<never> {
  if (!isApiError(error)) {
    return { ok: false, message: "Something went wrong. Please try again.", kind: "unknown" };
  }

  const result: ActionResult<never> = {
    ok: false,
    message: userMessage(error),
    kind: error.kind,
  };

  if (error.kind !== "validation" || !knownFields?.length) return result;

  const fields: FieldErrors = {};

  for (const message of error.messages) {
    const field = knownFields.find(
      (candidate) => message === candidate || message.startsWith(`${candidate} `),
    );
    if (field) (fields[field] ??= []).push(message);
  }

  return Object.keys(fields).length > 0 ? { ...result, fields } : result;
}
