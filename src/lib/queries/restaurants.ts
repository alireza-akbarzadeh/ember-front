"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { browserFetch } from "@/lib/api/browser";
import type { ListRestaurantsQuery, Paginated, Restaurant } from "@/lib/api/types";

import { queryKeys } from "./keys";

/**
 * Infinite catalogue scrolling.
 *
 * Reach for this only when the results change *without a navigation* — a
 * filter bar, a search box, a "load more" button. A first page that arrives
 * with the URL should come from a Server Component calling
 * `listRestaurants()`: that ships no query client, no fetch code and no JSON
 * payload to the browser, and it renders in the HTML.
 *
 * Pass the server-rendered first page as `initialData` and this hook adds
 * pagination without re-fetching what the user can already see.
 */
export function useInfiniteRestaurants(
  filters: ListRestaurantsQuery = {},
  options: { initialPage?: Paginated<Restaurant>; enabled?: boolean } = {},
) {
  const limit = filters.limit ?? 20;

  return useInfiniteQuery({
    queryKey: queryKeys.restaurants.list(filters),
    enabled: options.enabled ?? true,
    initialPageParam: 0,

    queryFn: ({ pageParam, signal }) =>
      browserFetch<Paginated<Restaurant>>("restaurants", {
        // `signal` matters here: without it, typing in a filter leaves one
        // in-flight request per keystroke and the slowest one wins.
        signal,
        query: {
          search: filters.search,
          city: filters.city,
          cuisine: filters.cuisine,
          priceLevel: filters.priceLevel,
          minRating: filters.minRating,
          maxDeliveryFeeCents: filters.maxDeliveryFeeCents,
          openNow: filters.openNow,
          latitude: filters.latitude,
          longitude: filters.longitude,
          radiusKm: filters.radiusKm,
          sort: filters.sort,
          limit,
          offset: pageParam,
        },
      }),

    // `hasMore` comes from the backend rather than being inferred from
    // `items.length === limit`, which is wrong exactly when the last page
    // happens to be full.
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.offset + lastPage.items.length : undefined,

    initialData: options.initialPage
      ? { pages: [options.initialPage], pageParams: [0] }
      : undefined,
  });
}
