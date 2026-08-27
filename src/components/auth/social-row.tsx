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
        <ProviderButton label="Apple" icon={<AppleMark />} />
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

/**
 * Apple's mark, in `currentColor` so it inverts with the theme.
 *
 * Drawn here rather than taken from lucide: lucide's `Apple` is a piece of
 * fruit with a leaf, which on a food-delivery sign-in screen reads as a
 * produce category rather than a sign-in provider.
 */
function AppleMark() {
  return (
    <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.66c-.03-2.5 2.04-3.7 2.13-3.76-1.16-1.7-2.97-1.93-3.61-1.96-1.54-.15-3 .9-3.78.9-.78 0-1.98-.88-3.25-.86-1.67.03-3.21.97-4.07 2.46-1.73 3-.44 7.45 1.25 9.89.82 1.19 1.8 2.53 3.09 2.48 1.24-.05 1.71-.8 3.21-.8s1.92.8 3.24.78c1.34-.03 2.18-1.21 3-2.41.94-1.38 1.33-2.72 1.35-2.79-.03-.01-2.59-1-2.62-3.93M14.6 4.6c.68-.83 1.14-1.98 1.02-3.13-.98.04-2.17.65-2.88 1.48-.63.73-1.19 1.9-1.04 3.02 1.1.09 2.22-.56 2.9-1.37" />
    </svg>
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
