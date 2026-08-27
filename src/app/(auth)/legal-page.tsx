import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AuthCanvas } from "@/components/auth/auth-card";

/**
 * Shared frame for the two legal pages linked from the sign-up checkbox.
 *
 * They exist so the checkbox does not link to a 404 — asking someone to agree
 * to a missing document is not a thing to ship. They deliberately contain **no
 * legal text**: terms and a privacy policy have to be written for this
 * business by someone who can be held to them, and inventing plausible-looking
 * clauses would be worse than an empty page.
 *
 * Replace the body with real copy; the frame can stay.
 */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    // Wider than the sign-in card: prose wants 60-75 characters a line, and a
    // 28rem column would set legal copy at about forty.
    <AuthCanvas className="max-w-xl">
      <div className="relative z-10 pt-6">
        <Link
          href="/register"
          aria-label="Back"
          className="tap grid size-11 place-items-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
      </div>

      <h1 className="relative z-10 mt-10 font-display text-3xl leading-tight sm:text-4xl">
        {title}
      </h1>
      <div className="relative z-10 mt-4 space-y-4 pb-16 text-muted-foreground">{children}</div>

      <div
        aria-hidden="true"
        className="dune pointer-events-none absolute inset-x-0 bottom-0 z-0 h-40"
      />
    </AuthCanvas>
  );
}
