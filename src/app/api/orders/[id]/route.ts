import { NextResponse } from "next/server";
import { z } from "zod";

import { badRequest, errorResponse } from "@/lib/api/route-response";
import { getOrder } from "@/server/orders";

/**
 * Live order status, for the tracking screen to poll.
 *
 * The only read in this app that genuinely belongs on the client: an order
 * moves from `confirmed` to `delivered` without the user doing anything, so
 * there is no navigation for a Server Component to hang off.
 *
 * No authorization happens here. `getOrder` sends the caller's session and the
 * backend answers 403 for an order the caller doesn't own — checking ownership
 * a second time in this handler would mean two places that could disagree.
 */

export async function GET(_request: Request, context: RouteContext<"/api/orders/[id]">) {
  const { id } = await context.params;

  if (!z.uuid().safeParse(id).success) return badRequest("Unknown order");

  try {
    const order = await getOrder(id);

    return NextResponse.json(order, {
      headers: {
        // Belt and braces: the fetch is already `no-store`, and this stops any
        // CDN or browser cache in front of the app from holding one customer's
        // order and serving it to the next.
        "cache-control": "private, no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
