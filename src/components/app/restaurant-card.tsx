import Image from "next/image";
import Link from "next/link";
import { Clock, Star, UtensilsCrossed } from "lucide-react";

import type { Restaurant } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/**
 * One restaurant, as it appears in a rail or a grid.
 *
 * A Server Component. The whole card — image, rating, fee maths — costs no
 * client JavaScript.
 *
 * Note what is *not* here: a favourite heart. The reference design has one,
 * and the backend has no favourites table, endpoint, or column. A heart that
 * fills on tap and forgets on reload is a worse experience than no heart, so
 * it waits for `POST /restaurants/:id/favourite` to exist.
 */
export function RestaurantCard({
  restaurant,
  className,
}: {
  restaurant: Restaurant;
  className?: string;
}) {
  return (
    <Link
      href={`/restaurants/${restaurant.id}`}
      className={cn(
        "tap group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-ember/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.99]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <RestaurantImage restaurant={restaurant} />

        {!restaurant.isOpen ? (
          <div className="absolute inset-0 grid place-items-center bg-black/60">
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-foreground">
              Closed
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="truncate font-display text-base leading-tight">{restaurant.name}</h3>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Star className="size-4 fill-amber text-amber" aria-hidden="true" />
          <span className="font-semibold text-foreground">
            {restaurant.ratingAverage.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <Clock className="size-4" aria-hidden="true" />
          {/* A single figure, not a fabricated range. The backend stores one
              prep time; inventing "25–35 min" from it would be making up
              precision the data does not have. */}
          <span>{restaurant.preparationMinutes} min</span>
        </p>

        {/*
          Two lines rather than one truncated one. At two-up on a 375px screen
          a card is about 160px wide, and "$2.49 delivery · $14 minimum" always
          lost its second half to an ellipsis — which hid the number a customer
          most needs before they start filling a basket.
        */}
        <p className="mt-auto text-sm">
          <span
            className={restaurant.deliveryFeeCents === 0 ? "text-lime" : "text-muted-foreground"}
          >
            {restaurant.deliveryFeeCents === 0
              ? "Free delivery"
              : `${money(restaurant.deliveryFeeCents)} delivery`}
          </span>
          {restaurant.minimumOrderCents > 0 ? (
            <span className="block text-muted-foreground">
              {money(restaurant.minimumOrderCents)} minimum
            </span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}

/**
 * The photo, or something deliberate in its place.
 *
 * Every restaurant in the current database has `imageUrl: null`, so the
 * fallback is the common case rather than an edge one. It is built from the
 * cuisine tag so two restaurants do not look identical, and it is honest: a
 * stock photo of someone else's pizza standing in for a real kitchen is a
 * small lie the customer discovers at the door.
 */
function RestaurantImage({ restaurant }: { restaurant: Restaurant }) {
  if (restaurant.imageUrl) {
    return (
      <Image
        src={restaurant.imageUrl}
        alt=""
        fill
        unoptimized
        sizes="(min-width: 1024px) 320px, 70vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  return (
    <div className="grid size-full place-items-center bg-gradient-to-br from-[var(--blush)] to-muted">
      <div className="flex flex-col items-center gap-2 text-ember">
        <UtensilsCrossed className="size-8" aria-hidden="true" />
        {restaurant.cuisines[0] ? (
          <span className="text-xs font-semibold tracking-[0.14em] uppercase">
            {restaurant.cuisines[0]}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Cents to a display price.
 *
 * Whole amounts drop the decimals — "$5 delivery" reads faster than
 * "$5.00 delivery" in a card the eye passes over in half a second.
 */
function money(cents: number): string {
  const value = cents / 100;
  return `$${value % 1 === 0 ? value.toFixed(0) : value.toFixed(2)}`;
}
