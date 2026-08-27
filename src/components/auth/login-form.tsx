"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

import { login } from "@/actions/auth";

import { CheckBox } from "./check-box";
import { Field } from "./field";
import { FormAlert } from "./form-alert";
import { PasswordField } from "./password-field";
import { SocialRow } from "./social-row";
import { SubmitButton } from "./submit-button";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(login, undefined);

  // React resets an uncontrolled form once its action settles. Losing a typed
  // address on a failed attempt is a small annoyance on desktop and a real one
  // on a phone, so the email is held here and survives. The password is not —
  // re-filling a password field after a failure is never the right default.
  const [email, setEmail] = useState("");

  const failed = state?.ok === false;
  const fields = failed ? state.fields : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <Field
        name="email"
        label="Email"
        type="email"
        icon={<Mail />}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        errors={fields?.email}
        placeholder="Enter your email"
        // The mobile keyboard contract: the right key layout, no leading
        // capital, no autocorrect mangling the domain, and a Next key that
        // moves to the password instead of submitting a half-filled form.
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="next"
        required
      />

      <PasswordField
        name="password"
        label="Password"
        errors={fields?.password}
        placeholder="Enter your password"
        autoComplete="current-password"
        enterKeyHint="go"
        required
        labelAction={
          <Link
            href="/forgot-password"
            className="tap text-sm font-medium text-ember hover:underline"
          >
            Forgot password?
          </Link>
        }
      />

      <CheckBox name="remember" defaultChecked>
        Keep me signed in
      </CheckBox>

      {failed ? <FormAlert message={state.message} kind={state.kind} /> : null}

      <SubmitButton label="Login" pendingLabel="Signing in" />

      <SocialRow />
    </form>
  );
}
