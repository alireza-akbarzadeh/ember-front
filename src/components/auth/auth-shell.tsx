import Link from "next/link";
import { ArrowLeft, Flame } from "lucide-react";

import { AuthCard, CanvasGlow } from "./auth-card";
import { BrandPanel } from "./brand-panel";
import { FoodCollage } from "./food-collage";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * The frame both sign-in screens sit in.
 *
 * A Server Component — only the theme toggle inside it needs the browser.
 *
 * One layout, read three ways:
 *
 *   phone   — the card fills the viewport, no chrome, safe-area padding. A
 *             screen, not a page.
 *   tablet  — the same column lifts into a centred card on a tinted canvas.
 *   desktop — a two-pane split. The brand panel takes the space a centred
 *             28rem form would otherwise leave empty, and the form keeps its
 *             phone-width column, because stretching it to 1400px would only
 *             put each label a mouse-width from its input.
 *
 * The wordmark and the food collage are the two pieces that move rather than
 * scale. Both belong to the form column up to `lg` and to the panel beyond it —
 * only ever one of each is displayed, so there is no duplicate "Ember home"
 * link for a screen reader to read twice.
 */
export function AuthShell({
  variant,
  title,
  emoji,
  subtitle,
  back,
  children,
  footer,
}: {
  variant: "login" | "register";
  title: string;
  emoji: string;
  subtitle: string;
  /** Shows the circular back control, as on the reference sign-up screen. */
  back?: boolean;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="relative min-h-dvh bg-canvas lg:grid lg:grid-cols-2 xl:grid-cols-[1.15fr_1fr]">
      <BrandPanel variant={variant} />

      <div className="relative flex justify-center sm:py-10 lg:px-8 xl:px-12">
        <CanvasGlow />

        <AuthCard>
          {/* Decorative, and positioned for a phone-width column. Above `lg`
              the panel carries the food imagery, and this would only crowd the
              heading. */}
          <div className="lg:hidden">
            <FoodCollage variant={variant} />
          </div>

          {/* z-10: these are real controls and must draw above the decorative
              plates and the dune, which sit at z-0 and are pointer-events-none. */}
          <div className="relative z-10 flex items-center justify-between pt-6  w-full">
            {back ? (
              <Link
                href="/"
                aria-label="Back to home"
                className="tap grid size-11 place-items-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95"
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </Link>
            ) : (
              <span />
            )}
            <ThemeToggle />
          </div>

          <header className="relative z-10 mt-6">
            <Link
              href="/"
              className="tap inline-flex flex-col gap-2 lg:hidden"
              aria-label="Ember home"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-gradient-ember shadow-ember">
                <Flame className="size-6 text-primary-foreground" aria-hidden="true" />
              </span>
              <span className="font-display text-3xl leading-none tracking-tight">Ember</span>
            </Link>
            <p className="mt-2 max-w-36 text-sm leading-snug text-muted-foreground lg:hidden">
              Kitchen-hot food, delivered fast
            </p>

            <h1 className="mt-10 font-display text-3xl leading-tight text-balance lg:mt-0 lg:text-4xl">
              {title}{" "}
              {/* The emoji carries no meaning the heading does not already have,
                  so it is hidden rather than read out as "waving hand sign". */}
              <span aria-hidden="true">{emoji}</span>
            </h1>
            <p className="mt-1.5 text-muted-foreground">{subtitle}</p>
          </header>

          <div className="relative z-10 mt-8">{children}</div>

          <div className="relative z-10 mt-8 pb-10 text-center text-sm text-muted-foreground">
            {footer}
          </div>

          {/* The dune. Decorative, and beneath the content — it must never sit
              over the last link in the footer on a short screen. */}
          <div
            aria-hidden="true"
            className="dune pointer-events-none absolute inset-x-0 bottom-0 z-0 h-40"
          />
        </AuthCard>
      </div>
    </div>
  );
}
