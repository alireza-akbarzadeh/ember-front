import "server-only";

import { cache } from "react";

import { authFetch } from "@/lib/api/client";
import type { ListOrdersQuery, Order, Paginated } from "@/lib/api/types";

/**
 * Order history and detail.
 *
 * Every read here is user-scoped and therefore uncached across requests. The
 * backend re-checks ownership on `/orders/:id` — a customer asking for another
 * customer's order id gets a 403, not a leak — so this layer passes the id
 * through without pretending to authorise it.
 */

export async function listOrders(query: ListOrdersQuery = {}): Promise<Paginated<Order>> {
  return authFetch<Paginated<Order>>("/orders", {
    query: { status: query.status, limit: query.limit, offset: query.offset },
  });
}

export const getOrder = cache(async (id: string): Promise<Order> => {
  return authFetch<Order>(`/orders/${id}`);
});
