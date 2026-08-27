"use client";

import { Moon, Sun } from "lucide-react";

// One definition, shared with the pre-paint script that reads the same key.
// Two copies of a storage key look identical right up until one is renamed.
import { THEME_STORAGE_KEY } from "@/components/theme-surface";
import { cn } from "@/lib/utils";

/**
 * Light/dark switch for the auth screens and the signed-in app.
 *
 * Three states exist, not two: light, dark, and "whatever the OS says". The
 * page starts in the third — no `data-theme` attribute, so the
 * `prefers-color-scheme` block in `globals.css` decides. Pressing this makes a
 * choice and pins it.
 *
 * Deliberately stateless. The current theme lives in one place — the
 * `data-theme` attribute — and both the icon and the button read it from
 * there: the icon through CSS, the handler through the DOM at click time.
 * Mirroring it into `useState` would mean an effect to seed that state, a
 * hydration mismatch to manage, and two sources that can disagree.
 *
 * The stored choice is applied by an inline script in the layout, *before*
 * first paint, so there is no flash of the wrong theme.
 */
export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    // `<html>`, not the themed wrapper: it is the one element that survives
    // every client-side navigation, so the choice cannot be lost by moving
    // between the auth screens and the app.
    const root = document.documentElement;

    // No attribute yet means the OS is deciding, so ask it what it decided.
    const current =
      root.dataset.theme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode, or site data blocked. The theme still applies to this
      // page; it just will not be remembered.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Describes the control, not the destination. The server cannot know
      // which theme a visitor will see, so "switch to dark" would be a coin
      // flip that reads wrong half the time.
      aria-label="Switch between light and dark theme"
      className={cn(
        "tap grid size-11 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95",
        className,
      )}
    >
      {/* Which icon shows is decided by CSS in `globals.css`, on the same
          cascade as the colour tokens — so it is already correct in the
          server-rendered HTML, before this component hydrates. */}
      <Sun className="when-light size-5" aria-hidden="true" />
      <Moon className="when-dark size-5" aria-hidden="true" />
    </button>
  );
}
