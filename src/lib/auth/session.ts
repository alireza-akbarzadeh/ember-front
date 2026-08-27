import "server-only";

import { cookies } from "next/headers";

import { isProduction } from "@/lib/env";
import type { AuthResponse } from "@/lib/api/types";

/**
 * Session storage.
 *
 * Tokens live in `httpOnly` cookies and never enter the JavaScript bundle,
 * `localStorage`, or a Zustand store. That is the whole security argument for
 * the BFF shape: a successful XSS on this app can *use* the session (so can a
 * CSRF-safe request), but it cannot read the tokens and walk away with a
 * long-lived refresh credential.
 *
 * The browser only ever talks to this Next.js app; the Bearer header is added
 * server-side. As a side effect the backend needs no CORS entry for the
 * browser at all.
 */

export const ACCESS_TOKEN_COOKIE = "ember_at";
export const REFRESH_TOKEN_COOKIE = "ember_rt";

/**
 * Expire the stored access token slightly before the backend does, so a
 * request that starts just under the wire doesn't arrive just over it.
 */
const EXPIRY_SKEW_SECONDS = 30;

/** The refresh token rotates on every use; this is only its outer bound. */
const REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const BASE_COOKIE = {
  httpOnly: true,
  secure: isProduction,
  /**
   * `lax` rather than `strict`: the session must survive a user arriving from
   * an emailed order-tracking link. Since the browser never issues a
   * cross-site *write* to this app — mutations go through Server Actions,
   * which React protects with an origin check — `lax` is the right trade.
   */
  sameSite: "lax",
  path: "/",
} as const;

export interface Session {
  accessToken: string | null;
  refreshToken: string | null;
}

/** Reads the session. Safe in Server Components, layouts and Route Handlers. */
export async function readSession(): Promise<Session> {
  const store = await cookies();

  return {
    accessToken: store.get(ACCESS_TOKEN_COOKIE)?.value ?? null,
    refreshToken: store.get(REFRESH_TOKEN_COOKIE)?.value ?? null,
  };
}

/**
 * Persists a fresh token pair.
 *
 * Only callable from a Server Action or Route Handler — Next.js forbids
 * mutating cookies during a render, because the headers are already sent.
 * Refresh during a page render is handled ahead of the render, in `proxy.ts`.
 *
 * `remember: false` writes the refresh token as a **session cookie**, with no
 * `Max-Age`, so the browser drops it when it closes. That is what "keep me
 * signed in" actually controls — the backend issues the same token either
 * way, and how long this device holds on to it is a client decision. On a
 * shared or borrowed phone it is the difference that matters.
 */
export async function writeSession(auth: AuthResponse, remember = true): Promise<void> {
  const store = await cookies();

  store.set(ACCESS_TOKEN_COOKIE, auth.accessToken, {
    ...BASE_COOKIE,
    maxAge: Math.max(auth.expiresIn - EXPIRY_SKEW_SECONDS, 0),
  });

  store.set(REFRESH_TOKEN_COOKIE, auth.refreshToken, {
    ...BASE_COOKIE,
    ...(remember ? { maxAge: REFRESH_MAX_AGE_SECONDS } : {}),
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_TOKEN_COOKIE);
  store.delete(REFRESH_TOKEN_COOKIE);
}

/**
 * Cookie attributes shared with `proxy.ts`, which sets the same pair through
 * `NextResponse.cookies` rather than the `next/headers` store. Keeping one
 * definition means a change to `sameSite` cannot apply to only one of them.
 */
export const sessionCookieOptions = {
  access: (expiresIn: number) => ({
    ...BASE_COOKIE,
    maxAge: Math.max(expiresIn - EXPIRY_SKEW_SECONDS, 0),
  }),
  refresh: () => ({ ...BASE_COOKIE, maxAge: REFRESH_MAX_AGE_SECONDS }),
};
