"use client";

import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";

import { logout } from "@/actions/auth";

/**
 * Sign out, as a real `<form>` rather than a link.
 *
 * A `GET` link that ends a session can be triggered by anything that fetches a
 * URL — a prefetcher, an image tag on another site, an email client warming
 * links. The POST a Server Action performs is origin-checked by React, so only
 * this app can invoke it.
 */
export function SignOutButton() {
  return (
    <form action={logout}>
      <SignOutControl />
    </form>
  );
}

function SignOutControl() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="tap flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 text-base font-semibold text-destructive transition-colors hover:bg-destructive/20 focus-visible:ring-3 focus-visible:ring-destructive/40 focus-visible:outline-none active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
    >
      <LogOut className="size-5" aria-hidden="true" />
      {pending ? "Signing out" : "Sign out"}
    </button>
  );
}
