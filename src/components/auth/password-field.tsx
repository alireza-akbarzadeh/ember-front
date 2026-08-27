"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

import { Field, type FieldProps } from "./field";

/** The backend's rule: length over composition, per NIST SP 800-63B. */
export const MINIMUM_PASSWORD_LENGTH = 10;

/**
 * A password box with a reveal toggle, and — on sign-up — a hint that counts
 * down to the length the backend actually requires.
 *
 * The hint measures one thing and says so. A five-bar "strength" readout would
 * invent an entropy score the API never checks, and calling a password weak
 * when the server will happily accept it is worse than saying nothing.
 */
export function PasswordField({
  meter = false,
  hint,
  onChange,
  ...props
}: Omit<FieldProps, "type" | "action" | "icon"> & { meter?: boolean }) {
  const [revealed, setRevealed] = useState(false);
  const [length, setLength] = useState(0);

  return (
    <Field
      {...props}
      type={revealed ? "text" : "password"}
      icon={<Lock />}
      hint={meter ? lengthHint(length) : hint}
      onChange={(event) => {
        if (meter) setLength(event.target.value.length);
        onChange?.(event);
      }}
      action={
        <button
          type="button"
          onClick={() => setRevealed((current) => !current)}
          // Deliberately out of the tab order: a keyboard user leaving the
          // password field wants the submit button, not this. Pointer and
          // screen-reader users still reach it.
          tabIndex={-1}
          aria-pressed={revealed}
          aria-label={revealed ? "Hide password" : "Show password"}
          className="tap -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95"
        >
          {revealed ? (
            <EyeOff className="size-5" aria-hidden="true" />
          ) : (
            <Eye className="size-5" aria-hidden="true" />
          )}
        </button>
      }
    />
  );
}

function lengthHint(length: number): string {
  if (length === 0) {
    return `At least ${MINIMUM_PASSWORD_LENGTH} characters. A short sentence beats a clever word.`;
  }
  if (length >= MINIMUM_PASSWORD_LENGTH) return "Long enough.";

  const remaining = MINIMUM_PASSWORD_LENGTH - length;
  return `${remaining} more character${remaining === 1 ? "" : "s"}.`;
}
