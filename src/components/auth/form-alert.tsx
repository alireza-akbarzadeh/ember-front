import { AlertTriangle } from "lucide-react";

import type { ApiErrorKind } from "@/lib/api/errors";

/**
 * The one place a form-level failure appears.
 *
 * Nothing here tries to be more helpful than the backend allows. Sign-in
 * answers the same "Invalid email or password" for an unknown address, a wrong
 * password and a suspended account — deliberately, so nobody can probe which
 * addresses have accounts. Do not add a friendlier variant that distinguishes
 * them.
 */
export function FormAlert({ message, kind }: { message: string; kind: ApiErrorKind }) {
  return (
    <div
      role="alert"
      className="mt-6 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3"
    >
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-sm text-foreground">{message}</p>
        {kind === "rate_limited" ? (
          <p className="mt-1 text-sm text-muted-foreground">
            Sign-in is limited to five attempts a minute.
          </p>
        ) : null}
      </div>
    </div>
  );
}
