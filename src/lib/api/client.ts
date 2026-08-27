import "server-only";

import { readSession } from "@/lib/auth/session";

import { ApiError } from "./errors";
import { apiRequest, type RequestOptions } from "./http";

/**
 * The two ways this app calls the backend. Everything above this file — the
 * data-access layer, Server Actions, Route Handlers — goes through one of
 * them, so "does this request carry the user's session?" is answered by the
 * function name rather than by remembering to pass a token.
 */

/**
 * Unauthenticated, and therefore cacheable across users.
 *
 * Only for routes the backend marks `@Public()` — today that is
 * `/auth/register`, `/auth/login`, `/auth/refresh` and `/auth/logout`. A
 * global `JwtAuthGuard` protects everything else, including the whole
 * catalogue, which answers 401 to an anonymous caller.
 */
export function publicFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return apiRequest<T>(path, options);
}

/**
 * Authenticated. Fails closed: no access token means no request, rather than
 * an anonymous call that quietly returns someone else's empty cart.
 *
 * Never cached — `apiRequest` defaults to `no-store` and this function does
 * not offer a cache option, so a per-user response cannot be written into the
 * shared data cache by accident.
 */
export async function authFetch<T>(
  path: string,
  options: Omit<RequestOptions, "token" | "cache"> = {},
): Promise<T> {
  const { accessToken } = await readSession();

  if (!accessToken) {
    throw new ApiError({
      status: 401,
      kind: "unauthorized",
      messages: ["You need to be signed in to do that."],
      path,
    });
  }

  return apiRequest<T>(path, { ...options, token: accessToken });
}
