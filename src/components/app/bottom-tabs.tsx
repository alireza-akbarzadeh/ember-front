"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bike, ClipboardList, Heart, Home, User } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The app's bottom tab bar, with the raised order button at its centre.
 *
 * A Client Component only because the active tab comes from `usePathname` —
 * the alternative is threading the current route through every page.
 *
 * Fixed to the viewport and padded for the home indicator. `pb-safe` resolves
 * to zero everywhere without insets, so it is safe unconditionally.
 *
 * Hidden from `lg` up, where the app uses a sidebar instead: a tab bar pinned
 * to the bottom of a 1400px window is a phone control stranded on a desktop.
 */
const TABS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/orders", label: "Orders", icon: ClipboardList },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/account", label: "Profile", icon: User },
] as const;

export function BottomTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur lg:hidden"
    >
      <div className="relative mx-auto flex max-w-md items-stretch justify-between px-2">
        {TABS.slice(0, 2).map((tab) => (
          <Tab key={tab.href} {...tab} active={isActive(pathname, tab.href)} />
        ))}

        {/* The centre action. A spacer holds its place in the flex row so the
            four tabs stay evenly spaced around it rather than shuffling
            sideways when it is absolutely positioned. */}
        <div className="w-16 shrink-0" aria-hidden="true" />

        {TABS.slice(2).map((tab) => (
          <Tab key={tab.href} {...tab} active={isActive(pathname, tab.href)} />
        ))}

        <Link
          href="/cart"
          aria-label="Your order"
          className="tap absolute -top-5 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-gradient-ember text-primary-foreground shadow-ember transition-transform focus-visible:ring-4 focus-visible:ring-ember/30 focus-visible:outline-none active:scale-95"
        >
          <Bike className="size-6" aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}

function Tab({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      // `page` rather than `true`: this marks the tab whose destination is the
      // document currently open, which is what a screen reader announces.
      aria-current={active ? "page" : undefined}
      className={cn(
        "tap flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[0.7rem] font-medium transition-colors",
        active ? "text-ember" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="size-5" aria-hidden="true" strokeWidth={active ? 2.4 : 2} />
      {label}
    </Link>
  );
}

/** `/orders/abc` keeps the Orders tab lit; `/` must not light everything. */
function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
