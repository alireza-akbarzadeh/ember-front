"use client";

import { useFormStatus } from "react-dom";
import { ArrowRight, Loader2 } from "lucide-react";

/**
 * The primary action.
 *
 * `useFormStatus` reads the pending state of the enclosing `<form>`, which is
 * why this is a separate leaf component: the form itself never re-renders to
 * disable its own button, so a half-typed field cannot be clobbered mid-submit.
 */
export function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      // Genuinely disabled rather than `aria-disabled`: this is what stops a
      // double-tap on a slow connection creating two accounts. The backend
      // also throttles credential endpoints to five calls a minute.
      className="tap flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-ember text-base font-semibold text-primary-foreground shadow-ember transition-all hover:brightness-105 focus-visible:ring-4 focus-visible:ring-ember/30 focus-visible:outline-none active:scale-[0.99] active:brightness-95 disabled:pointer-events-none disabled:opacity-70"
    >
      {pending ? (
        <>
          <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight className="size-5" aria-hidden="true" />
        </>
      )}
    </button>
  );
}
