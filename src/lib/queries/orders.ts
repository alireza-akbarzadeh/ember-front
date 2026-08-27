"use client";

import { useQuery } from "@tanstack/react-query";

import { BrowserApiError, browserFetch } from "@/lib/api/browser";
import type { Order } from "@/lib/api/types";

import { queryKeys } from "./keys";

/** Nothing more can happen to an order in one of these. */
const TERMINAL: ReadonlySet<Order["status"]> = new Set(["delivered", "cancelled"]);

const POLL_INTERVAL_MS = 15_000;

/**
 * Live order tracking.
 *
 * Seed it with the order the page already server-rendered, so the tracking
 * screen paints from HTML and this hook only supplies the *changes*.
 *
 * Polling stops on a terminal status. A tab left open on a delivered order
 * would otherwise call the backend every fifteen seconds indefinitely, which
 * across a real user base is a self-inflicted load test.
 */
export function useOrderStatus(orderId: string, initialOrder?: Order) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    initialData: initialOrder,

    queryFn: ({ signal }) => browserFetch<Order>(`orders/${orderId}`, { signal }),

    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && TERMINAL.has(status) ? false : POLL_INTERVAL_MS;
    },

    // The order does keep moving while the tab is hidden, so unlike the app
    // default this query is worth refreshing when the user comes back.
    refetchOnWindowFocus: true,

    retry: (failureCount, error) => {
      // 403 means this order is not the caller's, and 404 means it never
      // existed. Neither improves by asking again.
      if (error instanceof BrowserApiError && error.status >= 400 && error.status < 500) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
