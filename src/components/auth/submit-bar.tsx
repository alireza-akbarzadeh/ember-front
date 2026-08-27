"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

/**
 * The primary action, pinned where a thumb can reach it.
 *
 * Native apps put the commit button at the bottom of the screen, not below the
 * fold. This sticks to the viewport bottom on a phone and pads for the home
 * indicator, then relaxes into normal flow at `lg` where a mouse makes the
 * position irrelevant.
 *
 * `useFormStatus` reads the pending state of the enclosing `<form>`, so this
 * stays a leaf: no prop drilling, and the form itself does not re-render to
 * disable its own button.
 */
export function SubmitBar({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();

  return (
    // `sticky` with no `mt-auto`: on a short form the button simply follows
    // the fields, and it only pins itself once the content is taller than the
    // viewport — which is exactly what happens when a phone keyboard opens.
    // Pinning it unconditionally leaves a dead zone on a two-field sign-in.
    <div className="pb-safe sticky bottom-0 z-10 -mx-6 bg-gradient-to-t from-background via-background to-transparent px-6 pt-6 pb-4 lg:static lg:mx-0 lg:bg-none lg:px-0 lg:pt-8 lg:pb-0">
      <button
        type="submit"
        disabled={pending}
        // `aria-disabled` would leave it clickable; a genuinely disabled
        // button is what stops a double-tap creating two accounts. The
        // backend also throttles credentials to 5/minute.
        className="tap grid h-14 w-full place-items-center rounded-2xl bg-gradient-ember text-base font-semibold text-primary-foreground shadow-ember transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.99] active:brightness-95 disabled:pointer-events-none disabled:opacity-60"
      >
        {pending ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            {pendingLabel}
          </span>
        ) : (
          label
        )}
      </button>
    </div>
  );
}
