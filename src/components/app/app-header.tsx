import Link from "next/link";
import { ChevronDown, Flame, MapPin, Search, SlidersHorizontal } from "lucide-react";

import type { Address } from "@/lib/api/types";

import { ThemeToggle } from "@/components/theme-toggle";

/**
 * The app's top bar and search field.
 *
 * A Server Component: the address comes from the request, and the search box
 * is a real `<form>` that navigates. Neither needs the browser.
 *
 * The reference design puts a notification bell with an unread count here.
 * There is no notifications endpoint on the backend — no feed, no read state,
 * no count to fetch — so a bell would either sit permanently empty or show a
 * number someone made up. The theme switch takes that slot instead, which is a
 * control that does something.
 */
export function AppHeader({
  address,
  query,
}: {
  address: Address | null;
  query?: string;
}) {
  return (
    <header className="sticky top-0 z-30 bg-background/90 pt-safe backdrop-blur">
      <div className="flex items-center justify-between gap-3 px-6 pt-4">
        <Link
          href="/account/addresses"
          className="tap flex min-w-0 items-center gap-2 rounded-xl py-1 text-left"
        >
          <MapPin className="size-5 shrink-0 text-ember" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-xs text-muted-foreground">Deliver to</span>
            <span className="flex items-center gap-1 font-semibold">
              <span className="truncate">{address ? address.label : "Add an address"}</span>
              <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </span>
          </span>
        </Link>

        <Link href="/home" className="tap flex shrink-0 items-center gap-1.5" aria-label="Ember home">
          <span className="grid size-8 place-items-center rounded-xl bg-gradient-ember shadow-ember">
            <Flame className="size-4 text-primary-foreground" aria-hidden="true" />
          </span>
          <span className="hidden font-display text-xl leading-none tracking-tight sm:block">
            Ember
          </span>
        </Link>

        <ThemeToggle />
      </div>

      <form action="/home" className="px-6 pt-3 pb-3">
        <div className="tap flex h-13 items-center gap-3 rounded-2xl border border-input bg-surface px-4 focus-within:border-ember focus-within:ring-4 focus-within:ring-ember/15">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            aria-label="Search for food, restaurants, cuisines"
            placeholder="Search for food, restaurants, cuisines..."
            // `search` gives the phone keyboard a Search key instead of a
            // newline, and 16px stops iOS zooming the viewport on focus.
            enterKeyHint="search"
            autoCapitalize="none"
            autoCorrect="off"
            className="text-nozoom h-full min-w-0 flex-1 border-0 bg-transparent p-0 outline-none placeholder:text-muted-foreground/70"
          />
          <button
            type="submit"
            aria-label="Search"
            className="tap grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95"
          >
            <SlidersHorizontal className="size-5" aria-hidden="true" />
          </button>
        </div>
      </form>
    </header>
  );
}
