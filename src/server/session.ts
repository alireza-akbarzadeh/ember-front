import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { authFetch } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import { readSession } from "@/lib/auth/session";
import type { User } from "@/lib/api/types";

/**
 * The current user, resolved from the session cookie.
 *
 * `React.cache` means a layout, a page and three components can each ask "who
 * is signed in?" and the backend is called once per request.
 *
 * Nothing here trusts the cookie's presence: the access token is a signed JWT
 * the *backend* validates. A tampered cookie reaches `GET /users/me`, gets a
 * 401, and lands in the `null` branch — the same place a signed-out visitor
 * lands.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const { accessToken } = await readSession();
  if (!accessToken) return null;

  try {
    return await authFetch<User>("/users/me");
  } catch (error) {
    // 401 (expired between proxy and render) and 403 (suspended account) both
    // mean "no usable session". Anything else is a real outage and must not be
    // disguised as a signed-out page.
    if (isApiError(error) && (error.kind === "unauthorized" || error.kind === "forbidden")) {
      return null;
    }
    throw error;
  }
});

/**
 * The current user, or a redirect to sign-in.
 *
 * For pages that have nothing to render without one. Note that this is a
 * *convenience*, not the security boundary — every endpoint behind it is
 * authorised again by the backend.
 */
export async function requireUser(returnTo?: string): Promise<User> {
  const user = await getCurrentUser();
  if (user) return user;

  const target = returnTo ? `/login?next=${encodeURIComponent(returnTo)}` : "/login";
  redirect(target);
}
