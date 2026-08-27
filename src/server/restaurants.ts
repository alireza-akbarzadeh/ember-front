import "server-only";

import { cache } from "react";

import { authFetch } from "@/lib/api/client";
import type {
  ListRestaurantsQuery,
  MenuItem,
  Paginated,
  Restaurant,
  RestaurantMenu,
} from "@/lib/api/types";

/**
 * Data access layer for the restaurant catalogue.
 *
 * Call these from Server Components. Do **not** route a Server Component
 * through one of this app's own Route Handlers to reach the same data: that
 * adds an HTTP round trip inside the render and cannot be prerendered.
 *
 * ## Why none of this is cached across requests
 *
 * Every catalogue endpoint on the backend requires a session — there is no
 * `@Public()` on any route in `restaurants.controller.ts`, so an anonymous
 * `GET /api/restaurants` answers 401. A response fetched with a user's Bearer
 * token must not be written into a cache shared by all users, and `authFetch`
 * deliberately does not accept a cache option to make that impossible rather
 * than merely discouraged.
 *
 * `React.cache` still applies: it is scoped to a single request, so a page and
 * its `generateMetadata` asking for the same restaurant cost one call.
 *
 * If the backend later marks the catalogue `@Public()`, these become
 * `publicFetch` with `cache: { revalidate, tags }` and mutations invalidate
 * them by tag. That is a deliberate change on both sides, not something to
 * assume here.
 */

/**
 * The catalogue listing.
 *
 * Personalised even among signed-in users: the backend falls back to the
 * caller's default address for distance sorting when no coordinates are given.
 */
export async function listRestaurants(
  query: ListRestaurantsQuery = {},
): Promise<Paginated<Restaurant>> {
  return authFetch<Paginated<Restaurant>>("/restaurants", {
    query: {
      search: query.search,
      city: query.city,
      cuisine: query.cuisine,
      priceLevel: query.priceLevel,
      minRating: query.minRating,
      maxDeliveryFeeCents: query.maxDeliveryFeeCents,
      openNow: query.openNow,
      latitude: query.latitude,
      longitude: query.longitude,
      radiusKm: query.radiusKm,
      sort: query.sort,
      limit: query.limit,
      offset: query.offset,
    },
  });
}

export const getRestaurant = cache(async (id: string): Promise<Restaurant> => {
  return authFetch<Restaurant>(`/restaurants/${id}`);
});

/**
 * Restaurant, categories and items in one response.
 *
 * The backend assembles this from two queries rather than one per category, so
 * prefer it over calling `getRestaurant` and `listMenuItems` separately — a
 * menu with fifteen sections must not cost sixteen round trips.
 */
export const getRestaurantMenu = cache(async (id: string): Promise<RestaurantMenu> => {
  return authFetch<RestaurantMenu>(`/restaurants/${id}/menu`);
});

export const listMenuItems = cache(
  async (
    restaurantId: string,
    query: { categoryId?: string; limit?: number; offset?: number } = {},
  ): Promise<Paginated<MenuItem>> => {
    return authFetch<Paginated<MenuItem>>(`/restaurants/${restaurantId}/menu-items`, {
      query: { ...query },
    });
  },
);
