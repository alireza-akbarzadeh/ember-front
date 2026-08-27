import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, SearchX } from "lucide-react";

import { AppHeader } from "@/components/app/app-header";
import { CategoryRail } from "@/components/app/category-rail";
import { HeroBanner } from "@/components/app/hero-banner";
import { RestaurantCard } from "@/components/app/restaurant-card";
import { getDefaultAddress } from "@/server/addresses";
import { listRestaurants } from "@/server/restaurants";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Order food — Ember",
  robots: { index: false, follow: false },
};

export default async function HomePage({ searchParams }: PageProps<"/home">) {
  const { q, cuisine } = await searchParams;

  // Every catalogue endpoint on the backend requires a session, so there is no
  // useful anonymous version of this screen. `proxy.ts` guards the route too,
  // but that check only sees whether a cookie exists — this one asks the
  // backend who it belongs to.
  await requireUser("/home");

  const search = typeof q === "string" && q.trim() ? q.trim() : undefined;
  const activeCuisine = typeof cuisine === "string" ? cuisine : undefined;
  const filtering = Boolean(search || activeCuisine);

  const address = await getDefaultAddress();

  return (
    <>
      <AppHeader address={address} query={search} />

      <div className="space-y-7 px-6 pt-1">
        {/* The banner is an advert for the service, not for these results.
            Hiding it while filtering keeps the answer to the user's query at
            the top of the screen where they are looking. */}
        {!filtering ? <HeroBanner /> : null}

        <CategoryRail active={activeCuisine} />

        <section id="popular">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl">
              {search ? `Results for “${search}”` : activeCuisine ? cap(activeCuisine) : "Popular Near You"}
            </h2>
            {!filtering ? (
              <Link
                href="/restaurants"
                className="tap flex shrink-0 items-center gap-0.5 text-sm font-semibold text-ember hover:underline"
              >
                See all
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          {/*
            The list is the one part of this page that waits on the backend, so
            it streams behind its own boundary. The header, banner and rail are
            in the first response either way, which means the page is usable
            while the restaurants are still in flight.
          */}
          <Suspense key={`${search}-${activeCuisine}`} fallback={<CardSkeletons />}>
            <RestaurantList search={search} cuisine={activeCuisine} />
          </Suspense>
        </section>
      </div>
    </>
  );
}

async function RestaurantList({ search, cuisine }: { search?: string; cuisine?: string }) {
  const { items } = await listRestaurants({
    search,
    cuisine: cuisine ? [cuisine] : undefined,
    // Popularity is the backend's own ranking. Without an address on file it
    // cannot sort by distance, and asking it to would just return the default.
    sort: "popularity",
    limit: 12,
  });

  if (items.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
        <SearchX className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="font-medium">Nothing matched that</p>
        <p className="text-sm text-muted-foreground">
          Try a different cuisine, or clear the filters to see every kitchen.
        </p>
        <Link
          href="/home"
          className="tap mt-1 inline-flex h-11 items-center rounded-xl bg-gradient-ember px-5 text-sm font-semibold text-primary-foreground shadow-ember active:scale-[0.98]"
        >
          Show everything
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
      {items.map((restaurant) => (
        <li key={restaurant.id} className="contents">
          <RestaurantCard restaurant={restaurant} />
        </li>
      ))}
    </ul>
  );
}

function CardSkeletons() {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="aspect-[4/3] animate-pulse bg-muted" />
          <div className="space-y-2 p-3">
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function cap(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
