import Link from "next/link";
import { ArrowLeft, Flame } from "lucide-react";

import { FoodCollage } from "./food-collage";
import { ThemeToggle } from "./theme-toggle";

/**
 * The card both auth screens sit in.
 *
 * A Server Component — only the theme toggle inside it needs the browser.
 *
 * Sized as a phone screen and centred, which is how the design reads: this is
 * a single focused task, and stretching it to 1400px would only put the label
 * a mouse-width from its input. `100dvh` rather than `100vh`, because `vh` on
 * mobile Safari measures the viewport without the address bar and hides the
 * last stretch of the page under browser chrome.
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
    <div className="relative flex min-h-[100dvh] justify-center overflow-hidden bg-background">
      <div className="relative flex w-full max-w-[27rem] flex-col px-6 pt-safe pb-10">
        <FoodCollage variant={variant} />

        <div className="relative flex items-center justify-between pt-6">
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

        <header className="relative mt-6">
          <Link href="/" className="tap inline-flex flex-col gap-2" aria-label="Ember home">
            <span className="grid size-12 place-items-center rounded-2xl bg-gradient-ember shadow-ember">
              <Flame className="size-6 text-primary-foreground" aria-hidden="true" />
            </span>
            <span className="font-display text-3xl leading-none tracking-tight">Ember</span>
          </Link>
          <p className="mt-2 max-w-[9rem] text-sm leading-snug text-muted-foreground">
            Kitchen-hot food, delivered fast
          </p>

          <h1 className="mt-10 font-display text-3xl leading-tight">
            {title}{" "}
            {/* The emoji carries no meaning the heading does not already have,
                so it is hidden rather than read out as "waving hand sign". */}
            <span aria-hidden="true">{emoji}</span>
          </h1>
          <p className="mt-1.5 text-muted-foreground">{subtitle}</p>
        </header>

        <div className="relative mt-8">{children}</div>

        <div className="relative mt-8 pb-4 text-center text-sm text-muted-foreground">{footer}</div>

        {/* The dune. Decorative, and behind everything — it must never sit over
            the last link in the footer on a short screen. */}
        <div
          aria-hidden="true"
          className="dune pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40"
        />
      </div>
    </div>
  );
}
