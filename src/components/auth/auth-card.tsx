import { cn } from "@/lib/utils";

/**
 * The sheet every screen in the `(auth)` group sits on.
 *
 * Below `sm` it is deliberately not a card: it fills the viewport edge to edge
 * and pads for the notch and the home indicator, so a phone gets a *screen*
 * rather than a document with margins. From `sm` up it lifts off the canvas —
 * past roughly 640px a 28rem column on a bare background stops reading as
 * focused and starts reading as unfinished.
 *
 * `my-auto` rather than `items-center` on the parent: auto margins centre the
 * card when there is room and collapse to zero when the register form outgrows
 * the viewport. Flex centring would push the top of a tall card off-screen
 * where it cannot be scrolled back to.
 *
 * `isolate` is load-bearing. The dune and the food collage are positioned
 * children at `z-0`; without a stacking context here they would be layered
 * against whatever the page renders around the card instead of against it.
 */
export function AuthCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative isolate flex w-full max-w-md md:max-w-2xl flex-col overflow-hidden bg-background px-6 pt-safe pb-safe",
        "sm:my-auto sm:rounded-[2rem] sm:border sm:border-border sm:px-8 sm:shadow-card",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * The warm light the card sits in front of.
 *
 * Without it the canvas is a flat field — and in dark mode a flat field at
 * `oklch(0.105)` is a black rectangle, which is what a centred card on an empty
 * page looks like when people call it unfinished. One very soft ember wash
 * gives the space a reason to be there in both themes.
 *
 * Never rendered below `sm`: the card covers the whole viewport there, so a
 * 40rem blur would be paint work no phone ever shows.
 */
export function CanvasGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block"
    >
      <div className="absolute top-0 left-1/2 size-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/15 blur-[130px]" />
    </div>
  );
}

/**
 * A full-page canvas wrapping a single centred card — the layout for the auth
 * screens that have no second pane to fill (password reset, terms, privacy).
 *
 * The `sm:py-10` lives here rather than as a margin on the card so that a card
 * taller than the viewport still keeps its gap; auto margins alone would
 * collapse it.
 */
export function AuthCanvas({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh justify-center bg-canvas sm:py-10">
      <CanvasGlow />
      <AuthCard className={className}>{children}</AuthCard>
    </div>
  );
}
