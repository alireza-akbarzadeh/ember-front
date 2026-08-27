import { NextResponse, type NextRequest } from "next/server";

import { refreshTokens } from "@/lib/auth/refresh";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth/session";

/**
 * Proxy (Middleware before Next.js 16) — the only place a *page render* can
 * refresh the session.
 *
 * Next.js forbids writing cookies during a render: the headers are already on
 * their way by the time a Server Component runs. So a Server Component that
 * hits a 401 has nowhere to put a rotated token pair. Refreshing here, before
 * the route is matched, means every render downstream sees a valid access
 * token and the 401-retry dance disappears from the data layer entirely.
 *
 * This is a token exchange, not authorization. The redirect below is an
 * *optimistic* check on cookie presence — a forged cookie gets past it and is
 * then rejected by the backend, which is the only thing that actually decides.
 * Never treat reaching a page as proof of access; the data layer re-checks.
 */

/**
 * Route prefixes that are pointless without a session.
 *
 * `/home` is on the list because every catalogue endpoint on the backend is
 * behind the JWT guard — an anonymous visitor would get a shell full of 401s
 * rather than a browsable menu.
 */
const PROTECTED_PREFIXES = [
  "/home",
  "/account",
  "/orders",
  "/cart",
  "/checkout",
  "/restaurants",
  "/favorites",
] as const;

const LOGIN_PATH = "/login";

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  // The common case: a live access token. Nothing to do.
  if (accessToken) return NextResponse.next();

  // No credentials at all. Bounce only the routes that need one.
  if (!refreshToken) return guard(request, false);

  // The access token expired but the session did not. Rotate it now so the
  // render that follows is authenticated.
  try {
    const auth = await refreshTokens(refreshToken);

    const response = guard(request, true, {
      [ACCESS_TOKEN_COOKIE]: auth.accessToken,
      [REFRESH_TOKEN_COOKIE]: auth.refreshToken,
    });

    response.cookies.set(
      ACCESS_TOKEN_COOKIE,
      auth.accessToken,
      sessionCookieOptions.access(auth.expiresIn),
    );
    response.cookies.set(
      REFRESH_TOKEN_COOKIE,
      auth.refreshToken,
      sessionCookieOptions.refresh(),
    );

    return response;
  } catch {
    // Revoked, expired, or already spent. Drop the pair rather than retrying
    // on every subsequent request with a token the backend has burned.
    const response = guard(request, false);
    response.cookies.delete(ACCESS_TOKEN_COOKIE);
    response.cookies.delete(REFRESH_TOKEN_COOKIE);
    return response;
  }
}

/**
 * Builds the downstream response, redirecting unauthenticated users away from
 * protected routes.
 *
 * `overrides` are written onto the *request* headers, not the response: that
 * makes the freshly rotated access token visible to `cookies()` inside this
 * same render, instead of only on the next request.
 */
function guard(
  request: NextRequest,
  authenticated: boolean,
  overrides?: Record<string, string>,
): NextResponse {
  const { pathname, search } = request.nextUrl;

  if (!authenticated && PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const url = new URL(LOGIN_PATH, request.url);
    // Same-origin by construction — `pathname` comes from this request, so
    // this cannot be turned into an open redirect.
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (!overrides) return NextResponse.next();

  const headers = new Headers(request.headers);
  const cookies = new Map(
    request.cookies.getAll().map((cookie) => [cookie.name, cookie.value] as const),
  );

  for (const [name, value] of Object.entries(overrides)) cookies.set(name, value);

  headers.set(
    "cookie",
    [...cookies].map(([name, value]) => `${name}=${value}`).join("; "),
  );

  return NextResponse.next({ request: { headers } });
}

export const config = {
  /**
   * Everything except static assets and Next.js internals. A refresh attempt
   * on every image request would multiply backend load for no benefit.
   */
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
