import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * An outlined text field: label above, icon inside, one clear box.
 *
 * The box is a `<label>`, so the whole 56px rectangle — icon and padding
 * included — focuses the input. On a phone that is the difference between
 * hitting the field and hitting the gap next to it.
 *
 * No state: the focus treatment is `:focus-within` and the icon tint is
 * `peer`-free CSS, so it renders correctly before hydration and costs nothing
 * inside a Server Component.
 */

export interface FieldProps extends Omit<React.ComponentProps<"input">, "id" | "className"> {
  name: string;
  label: string;
  /** Leading glyph. Sized by the wrapper, so pass a bare icon. */
  icon?: React.ReactNode;
  /** Messages from the action for this field. The first is shown. */
  errors?: string[];
  /** Shown under the box when there is no error. */
  hint?: string;
  /** Slot on the label row, opposite the label — e.g. "Forgot password?". */
  labelAction?: React.ReactNode;
  /** Trailing control inside the box — e.g. the reveal toggle. */
  action?: React.ReactNode;
}

export function Field({
  name,
  label,
  icon,
  errors,
  hint,
  labelAction,
  action,
  ...props
}: FieldProps) {
  const invalid = Boolean(errors?.length);
  const describedBy = invalid ? `${name}-error` : hint ? `${name}-hint` : undefined;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={name} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {labelAction}
      </div>

      <label
        htmlFor={name}
        className={cn(
          "tap flex h-14 cursor-text items-center gap-3 rounded-xl border bg-surface px-4 transition-all",
          "focus-within:border-ember focus-within:ring-4 focus-within:ring-ember/15",
          invalid
            ? "border-destructive focus-within:border-destructive focus-within:ring-destructive/15"
            : "border-input",
        )}
      >
        {icon ? (
          <span
            aria-hidden="true"
            className={cn(
              "grid shrink-0 place-items-center transition-colors [&_svg]:size-5",
              invalid ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {icon}
          </span>
        ) : null}

        <input
          {...props}
          id={name}
          name={name}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          // 16px exactly. Below that iOS Safari zooms the viewport on focus
          // and never zooms back out.
          //
          // The scroll margins are for the software keyboard: when it opens,
          // the browser scrolls the focused input just far enough to clear it,
          // which leaves the hint and the error line underneath hidden behind
          // the keys. Six rems of bottom margin brings them up with the field.
          className="text-nozoom h-full min-w-0 flex-1 scroll-mt-6 scroll-mb-24 border-0 bg-transparent p-0 text-foreground outline-none placeholder:text-muted-foreground/70"
        />

        {action}
      </label>

      {invalid ? (
        <p id={`${name}-error`} role="alert" className="text-sm text-destructive">
          {errors?.[0]}
        </p>
      ) : hint ? (
        // Polite: a hint that changes as the user types waits for a pause
        // instead of interrupting mid-word. A static hint never fires.
        <p id={`${name}-hint`} aria-live="polite" className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
