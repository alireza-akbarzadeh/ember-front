import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * The sign-in / create-account switch, modelled on `UISegmentedControl` and
 * Material's tab row: a recessed track with one raised, selected segment.
 *
 * Built from `<Link>`s, not state. Two consequences worth the constraint:
 * `/login` and `/register` stay real URLs the proxy can redirect to with
 * `?next=`, and the control works before hydration — on a phone on a bad
 * connection, the first tap is never swallowed.
 *
 * A Server Component. The whole switch costs zero client JavaScript.
 */
export function AuthSegmented({ active, next }: { active: "login" | "register"; next?: string }) {
  const segments = [
    { key: "login", label: "Sign in", href: "/login" },
    { key: "register", label: "Create account", href: "/register" },
  ] as const;

  return (
    <div
      // `tablist` would promise arrow-key navigation between panels that do not
      // exist here — these are links to separate documents, so the honest
      // description is a small navigation landmark.
      role="navigation"
      aria-label="Account"
      className="mt-8 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface/60 p-1 backdrop-blur"
    >
      {segments.map((segment) => {
        const selected = segment.key === active;
        const href = next ? `${segment.href}?next=${encodeURIComponent(next)}` : segment.href;

        return (
          <Link
            key={segment.key}
            href={href}
            aria-current={selected ? "page" : undefined}
            className={cn(
              // 44px clears the iOS Human Interface Guidelines minimum target
              // and Material's 48dp with the container padding.
              "tap grid h-11 place-items-center rounded-xl text-sm font-semibold transition-all",
              "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              selected
                ? "bg-gradient-ember text-primary-foreground shadow-ember"
                : "text-muted-foreground hover:text-foreground active:scale-[0.98]",
            )}
          >
            {segment.label}
          </Link>
        );
      })}
    </div>
  );
}
