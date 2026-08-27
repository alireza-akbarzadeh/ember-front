import "server-only";

import { NextResponse } from "next/server";

import { isApiError, userMessage } from "./errors";

/**
 * The one way Route Handlers answer a failure.
 *
 * Shaped like the backend's own error envelope (`{ statusCode, message }`) so
 * `browserFetch` has a single format to parse no matter which side of the BFF
 * the failure came from.
 */
export function errorResponse(error: unknown): NextResponse {
  // A network failure carries status 0 — real to `ApiError`, meaningless as an
  // HTTP status. 502 is the honest answer: this app is fine, its upstream is
  // not. Deriving the status once keeps the body and the header agreeing.
  const status = isApiError(error) && error.status >= 400 ? error.status : 502;

  return NextResponse.json({ statusCode: status, message: userMessage(error) }, { status });
}

export function badRequest(message: string | string[]): NextResponse {
  return NextResponse.json({ statusCode: 400, message }, { status: 400 });
}
