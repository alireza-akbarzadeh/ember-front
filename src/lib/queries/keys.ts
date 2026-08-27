import type { ListRestaurantsQuery } from "@/lib/api/types";

/**
 * Query key factory.
 *
 * Keys are built here so that invalidation can be hierarchical: invalidating
 * `queryKeys.restaurants.all` clears every filtered list, because each list
 * key starts with it. Hand-written array literals scattered across components
 * lose that property the first time two of them disagree by one element.
 */
export const queryKeys = {
  restaurants: {
    all: ["restaurants"] as const,
    list: (query: ListRestaurantsQuery) => ["restaurants", "list", normalize(query)] as const,
  },
  orders: {
    all: ["orders"] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
  },
} as const;

/**
 * Keys are compared by structural equality, so `{ a: 1, b: 2 }` and
 * `{ b: 2, a: 1 }` would be two cache entries for one query. Sorting the
 * entries and dropping empties collapses them into one.
 */
function normalize(query: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== "" && value !== null)
      .sort(([left], [right]) => left.localeCompare(right)),
  );
}
