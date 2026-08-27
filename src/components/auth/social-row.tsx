import { Apple } from "lucide-react";

/**
 * Google and Apple sign-in.
 *
 * **These are disabled on purpose.** The backend exposes exactly four public
 * auth routes — register, login, refresh and logout — and no OAuth callback,
 * no provider config, no way to exchange a Google credential for a session.
 * Wiring the buttons up would mean inventing endpoints that do not exist.
 *
 * They are rendered rather than dropped so the layout matches the design and
 * the work is a few lines away once `/auth/google` and `/auth/apple` land:
 * remove `disabled`, wrap each in a form posting to the provider route.
 * A button that looks live and silently does nothing is worse than one that
 * says so.
 */
export function SocialRow() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <span className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted-foreground">or continue with</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <ProviderButton label="Google" icon={<GoogleMark />} />
        <ProviderButton label="Apple" icon={<Apple className="size-5" aria-hidden="true" />} />
      </div>

      <p id="social-status" className="text-center text-xs text-muted-foreground">
        Social sign-in is coming soon.
      </p>
    </div>
  );
}

function ProviderButton({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <button
      type="button"
      disabled
      // Genuinely disabled, not just dimmed — there is nothing behind it to
      // call. The caption below is wired up as the description so the reason
      // is announced rather than left to the visual dimming.
      aria-describedby="social-status"
      className="tap flex h-14 items-center justify-center gap-2.5 rounded-xl border border-input bg-surface text-sm font-semibold text-foreground opacity-60"
    >
      {icon}
      {label}
    </button>
  );
}

/** Google's mark in its own colours; lucide has no brand icon for it. */
function GoogleMark() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.87c2.27-2.09 3.56-5.17 3.56-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.87-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.28a12 12 0 0 0 0 10.76l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l3.99 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}
