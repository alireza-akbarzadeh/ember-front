"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";

import { authFetch } from "@/lib/api/client";
import { actionError, actionOk, type ActionResult } from "@/lib/api/errors";
import type { Cart, Order } from "@/lib/api/types";

/**
 * Basket mutations.
 *
 * Every one of these returns the *server's* cart rather than a locally patched
 * copy. Prices are read live from the menu on each request, so a restaurant
 * changing a price mid-session is reflected before the customer commits to it
 * — which only works if the client stops keeping its own totals.
 *
 * `refresh()` re-renders the current route so Server Components reading
 * `getCart()` pick up the change. No `revalidateTag` here: the cart is never
 * written to the shared data cache, so there is nothing tagged to invalidate.
 */

const uuid = z.uuid("Unknown menu item");
const quantity = z.coerce.number().int().min(0).max(50);

const checkoutSchema = z.object({
  deliveryAddress: z.string().trim().min(5, "Enter a delivery address").max(300),
  deliveryNotes: z.string().trim().max(500).optional(),
});

const CHECKOUT_FIELDS = ["deliveryAddress", "deliveryNotes"] as const;

export async function addToCart(
  menuItemId: string,
  requested = 1,
): Promise<ActionResult<Cart>> {
  const parsed = z.object({ menuItemId: uuid, quantity: quantity.min(1) }).safeParse({
    menuItemId,
    quantity: requested,
  });

  if (!parsed.success) {
    return { ok: false, kind: "validation", message: parsed.error.issues[0].message };
  }

  try {
    const cart = await authFetch<Cart>("/cart/items", {
      method: "POST",
      body: parsed.data,
    });

    refresh();
    return actionOk(cart);
  } catch (error) {
    return actionError(error);
  }
}

/** Sets an absolute quantity. Zero removes the line. */
export async function setCartItemQuantity(
  menuItemId: string,
  next: number,
): Promise<ActionResult<Cart>> {
  const parsed = z.object({ menuItemId: uuid, quantity }).safeParse({
    menuItemId,
    quantity: next,
  });

  if (!parsed.success) {
    return { ok: false, kind: "validation", message: parsed.error.issues[0].message };
  }

  try {
    const cart = await authFetch<Cart>(`/cart/items/${parsed.data.menuItemId}`, {
      method: "PATCH",
      body: { quantity: parsed.data.quantity },
    });

    refresh();
    return actionOk(cart);
  } catch (error) {
    return actionError(error);
  }
}

export async function removeCartItem(menuItemId: string): Promise<ActionResult<Cart>> {
  const parsed = uuid.safeParse(menuItemId);

  if (!parsed.success) {
    return { ok: false, kind: "validation", message: "Unknown menu item" };
  }

  try {
    const cart = await authFetch<Cart>(`/cart/items/${parsed.data}`, { method: "DELETE" });
    refresh();
    return actionOk(cart);
  } catch (error) {
    return actionError(error);
  }
}

export async function clearCart(): Promise<ActionResult<void>> {
  try {
    await authFetch<void>("/cart", { method: "DELETE" });
    refresh();
    return actionOk(undefined);
  } catch (error) {
    return actionError(error);
  }
}

/**
 * Turns the basket into an order.
 *
 * Only the delivery details travel: restaurant, items, quantities and every
 * price come from the stored cart and the live menu server-side, so a client
 * cannot smuggle a cheaper basket in at the last step. Do not "help" by
 * sending totals — the backend ignores them, and sending them invites a future
 * refactor to start trusting them.
 */
export async function checkout(
  _previous: ActionResult<void> | undefined,
  formData: FormData,
): Promise<ActionResult<void>> {
  const notes = formData.get("deliveryNotes");

  const parsed = checkoutSchema.safeParse({
    deliveryAddress: formData.get("deliveryAddress"),
    deliveryNotes: typeof notes === "string" && notes.trim() ? notes.trim() : undefined,
  });

  if (!parsed.success) {
    const fields: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      (fields[issue.path.join(".") || "form"] ??= []).push(issue.message);
    }
    return { ok: false, kind: "validation", message: "Please check your delivery details.", fields };
  }

  let order: Order;

  try {
    order = await authFetch<Order>("/cart/checkout", {
      method: "POST",
      body: parsed.data,
    });
  } catch (error) {
    return actionError(error, CHECKOUT_FIELDS);
  }

  redirect(`/orders/${order.id}`);
}
