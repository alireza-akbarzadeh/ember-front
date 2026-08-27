import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { badRequest, errorResponse } from "@/lib/api/route-response";
import { listRestaurants } from "@/server/restaurants";
import { RESTAURANT_SORTS } from "@/lib/api/types";

/**
 * Browser-facing search endpoint.
 *
 * This exists for the *interactive* catalogue only — infinite scroll and
 * search-as-you-type, where the results change without a navigation. The
 * first page of a restaurant listing should still be rendered by a Server
 * Component calling `listRestaurants` directly: routing a render through this
 * handler adds an HTTP hop inside the render and cannot be prerendered.
 *
 * Query parameters are re-validated here, not merely forwarded. This handler
 * is publicly reachable, so its input is untrusted no matter what the UI
 * sends.
 */

const querySchema = z.object({
  search: z.string().trim().min(1).max(100).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  cuisine: z.array(z.string().trim().toLowerCase()).optional(),
  priceLevel: z.array(z.coerce.number().int().min(1).max(4)).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxDeliveryFeeCents: z.coerce.number().int().min(0).optional(),
  openNow: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(0.5).max(100).optional(),
  sort: z.enum(RESTAURANT_SORTS).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const parsed = querySchema.safeParse({
    search: params.get("search") ?? undefined,
    city: params.get("city") ?? undefined,
    cuisine: params.getAll("cuisine").length ? params.getAll("cuisine") : undefined,
    priceLevel: params.getAll("priceLevel").length ? params.getAll("priceLevel") : undefined,
    minRating: params.get("minRating") ?? undefined,
    maxDeliveryFeeCents: params.get("maxDeliveryFeeCents") ?? undefined,
    openNow: params.get("openNow") ?? undefined,
    latitude: params.get("latitude") ?? undefined,
    longitude: params.get("longitude") ?? undefined,
    radiusKm: params.get("radiusKm") ?? undefined,
    sort: params.get("sort") ?? undefined,
    limit: params.get("limit") ?? undefined,
    offset: params.get("offset") ?? undefined,
  });

  if (!parsed.success) {
    return badRequest(parsed.error.issues.map((issue) => issue.message));
  }

  try {
    return NextResponse.json(await listRestaurants(parsed.data));
  } catch (error) {
    // The backend's own message is safe to relay — its exception filter has
    // already stripped SQL, stack traces and connection details. Anything it
    // did not shape is replaced inside `errorResponse`.
    return errorResponse(error);
  }
}
