import "server-only";

import { cache } from "react";

import { authFetch } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import type { Cart } from "@/lib/api/types";

/**
 * The signed-in user's basket.
 *
 * Never cached across requests — a shared cart entry is one customer seeing
 * another's order. `React.cache` is safe because its scope is a single
 * request; `next.revalidate` would not be, and `authFetch` does not offer it.
 */
export const getCart = cache(async (): Promise<Cart | null> => {
  try {
    return await authFetch<Cart>("/cart");
  } catch (error) {
    // A signed-out visitor has no cart rather than an error. The header badge
    // and the basket sheet both render fine against `null`.
    if (isApiError(error) && error.kind === "unauthorized") return null;
    throw error;
  }
});

/** Item count for the header badge, without the caller unpacking a nullable cart. */
export async function getCartCount(): Promise<number> {
  const cart = await getCart();
  return cart?.items.reduce((total, line) => total + line.quantity, 0) ?? 0;
}
