import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Your account — Ember",
  robots: { index: false, follow: false },
};

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  courier: "Rider",
  restaurant_owner: "Kitchen",
  admin: "Admin",
};

export default async function AccountPage() {
  // Redirects to sign-in when there is no session. `proxy.ts` guards this
  // prefix too, but that check is optimistic — it only sees whether a cookie
  // exists. This one asks the backend who the cookie belongs to.
  const user = await requireUser("/account");

  return (
    <div className="relative min-h-[100dvh] px-6 pt-safe pb-10">
      <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 opacity-50" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-[-16rem] left-1/2 size-[30rem] -translate-x-1/2 rounded-full bg-ember/15 blur-[130px]"
      />

      <div className="relative mx-auto w-full max-w-md pt-8">
        <Link
          href="/"
          className="tap -ml-2 inline-flex h-11 items-center gap-1 rounded-xl px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
          Home
        </Link>

        <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-ember uppercase">
          {ROLE_LABELS[user.role] ?? user.role}
        </p>
        <h1 className="mt-3 text-[clamp(2.4rem,8vw,3.4rem)] leading-[0.95]">{user.fullName}</h1>

        <dl className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface/60 backdrop-blur">
          <Row label="Email" value={user.email} />
          <Row label="Phone" value={user.phone ?? "Not added"} muted={!user.phone} />
          <Row
            label="Member since"
            value={new Date(user.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          />
        </dl>

        <div className="mt-8">
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border px-4 py-4 last:border-b-0">
      <dt className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className={`min-w-0 truncate text-right ${muted ? "text-muted-foreground" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
