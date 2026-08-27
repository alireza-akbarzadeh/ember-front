import "server-only";

import { cache } from "react";

import { authFetch } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import type { Address } from "@/lib/api/types";

/**
 * The signed-in user's saved addresses.
 *
 * `GET /addresses` is one of the few list endpoints that answers a bare array
 * rather than the `PaginatedDto` envelope — a person has a handful of
 * addresses, not pages of them. Do not reach for `.items` here.
 *
 * The backend returns them default-first.
 *
 * User-scoped, so never cached across requests. `React.cache` still applies:
 * the header's "Deliver to" chip and anything else wanting the default address
 * should cost one call between them.
 */
export const listAddresses = cache(async (): Promise<Address[]> => {
  try {
    return await authFetch<Address[]>("/addresses");
  } catch (error) {
    // A signed-out visitor has no addresses rather than an error — the header
    // falls back to "Add an address".
    if (isApiError(error) && error.kind === "unauthorized") return [];
    throw error;
  }
});

/**
 * The address deliveries go to unless told otherwise.
 *
 * Falls back to the first saved address when none is flagged default, so a
 * user who added one address without ticking anything still gets a sensible
 * answer instead of an empty header.
 */
export async function getDefaultAddress(): Promise<Address | null> {
  const addresses = await listAddresses();
  return addresses.find((address) => address.isDefault) ?? addresses[0] ?? null;
}
