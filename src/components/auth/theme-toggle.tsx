"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export const THEME_STORAGE_KEY = "ember-auth-theme";

type Choice = "light" | "dark";

/**
 * Light/dark switch for the auth screens.
 *
 * Three states exist, not two: light, dark, and "whatever the OS says". The
 * page starts in the third — no `data-theme` attribute, so the
 * `prefers-color-scheme` block in `globals.css` decides. Pressing this makes a
 * choice and pins it.
 *
 * The stored choice is applied by an inline script in the layout, *before*
 * first paint. Doing it here instead would render the default theme, then
 * repaint — the white flash every themed site used to have.
 */
export function ThemeToggle() {
  const [choice, setChoice] = useState<Choice | null>(null);

  // Reads what the pre-paint script already applied, so the icon matches the
  // page on the very first frame rather than flipping after hydration.
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".auth-theme");
    const applied = root?.dataset.theme;

    if (applied === "light" || applied === "dark") {
      setChoice(applied);
      return;
    }

    setChoice(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Choice = choice === "dark" ? "light" : "dark";
    setChoice(next);

    const root = document.querySelector<HTMLElement>(".auth-theme");
    if (root) root.dataset.theme = next;

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode, or site data blocked. The theme still applies for this
      // page; it just will not be remembered.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Until the effect runs, `choice` is null and the label would be a
      // guess. Describing the control rather than the destination keeps it
      // honest through that first frame.
      aria-label={choice ? `Switch to ${choice === "dark" ? "light" : "dark"} theme` : "Switch theme"}
      className="tap grid size-11 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95"
    >
      {/* Which one shows is decided by CSS in `globals.css`, using the same
          cascade as the colour tokens — so the icon is already correct in the
          server-rendered HTML, before this component hydrates. */}
      <Sun className="when-light size-5" aria-hidden="true" />
      <Moon className="when-dark size-5" aria-hidden="true" />
    </button>
  );
}
