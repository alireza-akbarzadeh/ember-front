import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";

import { AuthCanvas } from "@/components/auth/auth-card";

export const metadata: Metadata = {
  title: "Reset your password — Ember",
  robots: { index: false, follow: false },
};

/**
 * A holding page, not a reset flow.
 *
 * The backend has no password-reset endpoint — no token issue, no token
 * verify, no email transport. Building a form here would collect an address
 * and drop it, which is worse than a dead link, so this says plainly what the
 * situation is and gives a way out.
 *
 * When `POST /auth/forgot-password` and `POST /auth/reset-password` exist,
 * this becomes a single-field form and the copy below goes away.
 */
export default function ForgotPasswordPage() {
  return (
    <AuthCanvas>
      <div className="relative z-10 pt-6">
        <Link
          href="/login"
          aria-label="Back to login"
          className="tap grid size-11 place-items-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
      </div>

      {/* Pushed down the screen on a phone, where the card is the whole
          viewport; pulled back up once the card is a card on a canvas. */}
      <div className="relative z-10 mt-16 pb-12 sm:mt-10">
        <span className="grid size-12 place-items-center rounded-2xl bg-gradient-ember shadow-ember">
          <KeyRound className="size-6 text-primary-foreground" aria-hidden="true" />
        </span>

        <h1 className="mt-6 font-display text-3xl leading-tight text-balance sm:text-4xl">
          Password reset isn&rsquo;t ready
        </h1>

        <p className="mt-3 text-muted-foreground">
          We can&rsquo;t reset passwords from here yet. Get in touch and we&rsquo;ll sort your
          account out by hand.
        </p>

        <a
          href="mailto:support@ember.example"
          className="tap mt-8 flex h-14 w-full items-center justify-center rounded-xl bg-gradient-ember text-base font-semibold text-primary-foreground shadow-ember transition-all hover:brightness-105 focus-visible:ring-4 focus-visible:ring-ember/30 focus-visible:outline-none active:scale-[0.99]"
        >
          Email support
        </a>

        <Link
          href="/login"
          className="tap mt-3 flex h-14 w-full items-center justify-center rounded-xl border border-input bg-surface text-base font-semibold text-foreground transition-colors hover:bg-muted active:scale-[0.99]"
        >
          Back to login
        </Link>
      </div>

      <div
        aria-hidden="true"
        className="dune pointer-events-none absolute inset-x-0 bottom-0 z-0 h-40"
      />
    </AuthCanvas>
  );
}
