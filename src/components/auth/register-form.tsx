"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Mail, Phone, User } from "lucide-react";

import { register } from "@/actions/auth";

import { CheckBox } from "./check-box";
import { Field } from "./field";
import { FormAlert } from "./form-alert";
import { PasswordField } from "./password-field";
import { SubmitButton } from "./submit-button";

export function RegisterForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(register, undefined);

  // Everything except the passwords survives a failed attempt — see LoginForm.
  const [values, setValues] = useState({ fullName: "", email: "", phone: "" });

  const set =
    (key: keyof typeof values) => (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [key]: event.target.value }));

  const failed = state?.ok === false;
  const fields = failed ? state.fields : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
        <Field
          name="fullName"
          label="Full Name"
          icon={<User />}
          value={values.fullName}
          onChange={set("fullName")}
          errors={fields?.fullName}
          placeholder="Enter your full name"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
          required
        />
        <Field
          name="email"
          label="Email"
          type="email"
          icon={<Mail />}
          value={values.email}
          onChange={set("email")}
          errors={fields?.email}
          placeholder="Enter your email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
      <PasswordField
        name="password"
        label="Password"
        errors={fields?.password}
        placeholder="Create a password"
        autoComplete="new-password"
        enterKeyHint="next"
        meter
        required
      />

      <PasswordField
        name="confirmPassword"
        label="Confirm Password"
        errors={fields?.confirmPassword}
        placeholder="Confirm your password"
        // Also `new-password`: telling a manager this is a *current* password
        // makes it offer to fill the one being replaced.
        autoComplete="new-password"
        enterKeyHint="next"
        required
      />
      </div>

      <Field
        name="phone"
        label="Phone"
        type="tel"
        icon={<Phone />}
        value={values.phone}
        onChange={set("phone")}
        errors={fields?.phone}
        placeholder="+15551234567"
        hint="Optional. Riders use it when they're at your door."
        inputMode="tel"
        autoComplete="tel"
        enterKeyHint="go"
      />

      <CheckBox name="terms" required errors={fields?.terms}>
        I agree to the{" "}
        <Link href="/terms" className="font-medium text-ember hover:underline">
          Terms &amp; Conditions
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="font-medium text-ember hover:underline"
        >
          Privacy Policy
        </Link>
      </CheckBox>

      {failed ? <FormAlert message={state.message} kind={state.kind} /> : null}

      <SubmitButton label="Create Account" pendingLabel="Creating account" />
    </form>
  );
}
