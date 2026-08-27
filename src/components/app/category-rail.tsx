import Link from "next/link";
import {
  Beef,
  CakeSlice,
  Croissant,
  LayoutGrid,
  Leaf,
  Pizza,
  Soup,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The cuisine filter rail.
 *
 * Every entry maps to a cuisine tag that **actually exists in the data**, so
 * no chip leads to an empty screen. That is why the reference design's
 * "Desserts" and "Drinks" are not here and Italian, Mexican and Healthy are:
 * the seeded restaurants carry `italian`, `mexican`, `healthy`, and nothing
 * carries `dessert` or `drinks`. A filter that always returns nothing looks
 * like a broken app, not a thin catalogue.
 *
 * Keep this list in step with the tags in use:
 *   GET /api/restaurants?limit=100 → collect `cuisines[]`
 *
 * Links, not state: each chip is a real URL, so a filtered view can be
 * shared, bookmarked, and reached by the back button — and the rail works
 * before hydration.
 */
const CATEGORIES: { label: string; cuisine?: string; icon: LucideIcon }[] = [
  { label: "All", icon: LayoutGrid },
  { label: "Pizza", cuisine: "pizza", icon: Pizza },
  { label: "Burgers", cuisine: "burgers", icon: Beef },
  { label: "Asian", cuisine: "asian", icon: Soup },
  { label: "Italian", cuisine: "italian", icon: CakeSlice },
  { label: "Mexican", cuisine: "mexican", icon: Croissant },
  { label: "Healthy", cuisine: "healthy", icon: Leaf },
];

export function CategoryRail({ active }: { active?: string }) {
  return (
    <nav aria-label="Cuisines" className="-mx-6">
      {/*
        `snap-x` gives the rail the paged feel of a native carousel, and
        `scrollbar-none` hides the bar on desktop where it would otherwise sit
        under the chips. The horizontal padding is on the track rather than the
        parent so the first and last chip can still reach the screen edge.
      */}
      <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-6 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CATEGORIES.map(({ label, cuisine, icon: Icon }) => {
          const selected = cuisine === active || (!cuisine && !active);

          return (
            <li key={label} className="snap-start">
              <Link
                href={cuisine ? `/home?cuisine=${cuisine}` : "/home"}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "tap flex w-[4.75rem] flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition-all focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95",
                  selected
                    ? "border-transparent bg-gradient-ember text-primary-foreground shadow-ember"
                    : "border-border bg-surface text-muted-foreground hover:border-ember/40 hover:text-foreground",
                )}
              >
                <Icon className="size-6" aria-hidden="true" />
                <span className="text-xs font-medium">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
