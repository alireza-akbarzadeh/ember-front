import "server-only";

import { apiRequest } from "@/lib/api/http";
import type { AuthResponse } from "@/lib/api/types";

/**
 * Kept apart from `lib/api/client.ts` on purpose: `proxy.ts` needs to refresh,
 * and the rest of that module reaches for `next/headers`, which has no meaning
 * before a route is matched.
 */

/**
 * Exchanges a refresh token for a new pair.
 *
 * The backend rotates on every use, so the returned tokens *must* be persisted
 * by the caller or the session is lost — the old refresh token is already dead
 * by the time this resolves. Callers that cannot write cookies must not call
 * this.
 */
export function refreshTokens(refreshToken: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/refresh", {
    method: "POST",
    body: { refreshToken },
    // A failed refresh is a sign-out, not something to paper over with a
    // second attempt against a token the backend has already burned.
    retries: 0,
  });
}
