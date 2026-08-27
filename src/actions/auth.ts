"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";

import { publicFetch } from "@/lib/api/client";
import { actionError, type ActionResult } from "@/lib/api/errors";
import type { AuthResponse } from "@/lib/api/types";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { clearSession, readSession, writeSession } from "@/lib/auth/session";

/**
 * Authentication mutations.
 *
 * Server Actions are reachable by direct POST, not only through this app's
 * forms, so each one validates its own input rather than trusting the UI that
 * called it. The schemas below mirror the backend's DTOs so a mistyped
 * password is caught without a round trip — the backend still validates, and
 * its answer is authoritative.
 *
 * Failures are *returned*, never thrown: React replaces a thrown error in
 * production with an opaque digest, which would discard exactly the field
 * detail the form needs.
 */

const loginSchema = z.object({
  email: z.email("Enter a valid email address").max(255),
  password: z.string().min(1, "Enter your password").max(128),
});

const registerSchema = z
  .object({
    email: z.email("Enter a valid email address").max(255),
    // Length over composition, matching the backend's NIST-derived rule.
    password: z.string().min(10, "Use at least 10 characters").max(128),
    confirmPassword: z.string(),
    fullName: z.string().trim().min(2, "Enter your name").max(120),
    phone: z
      .string()
      .regex(/^\+[1-9]\d{7,14}$/, "Use international format, e.g. +15551234567")
      .optional(),
    // The checkbox only reaches here when ticked; an unticked box submits no
    // value at all. `literal` therefore doubles as the required check.
    terms: z.literal("on", { message: "Accept the terms to continue" }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const LOGIN_FIELDS = ["email", "password"] as const;
const REGISTER_FIELDS = ["email", "password", "fullName", "phone"] as const;

export async function login(
  _previous: ActionResult<void> | undefined,
  formData: FormData,
): Promise<ActionResult<void>> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return fromZod(parsed.error);

  try {
    const auth = await publicFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: parsed.data,
    });

    // An unticked checkbox submits nothing, so absence means "do not keep me
    // signed in" and the refresh token becomes a session cookie.
    await writeSession(auth, formData.get("remember") === "on");
  } catch (error) {
    return actionError(error, LOGIN_FIELDS);
  }

  // Outside the try: `redirect` signals by throwing, and catching it here
  // would turn a successful sign-in into a generic failure.
  redirect(safeRedirectPath(formData.get("next")));
}

export async function register(
  _previous: ActionResult<void> | undefined,
  formData: FormData,
): Promise<ActionResult<void>> {
  const phone = formData.get("phone");

  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    fullName: formData.get("fullName"),
    phone: typeof phone === "string" && phone.trim() ? phone.trim() : undefined,
    terms: formData.get("terms"),
  });

  if (!parsed.success) return fromZod(parsed.error);

  // `confirmPassword` and `terms` are this app's concerns, not the API's. The
  // backend's ValidationPipe runs with `forbidNonWhitelisted`, so forwarding
  // them would not be ignored — it would be a 400.
  const { confirmPassword: _confirm, terms: _terms, ...payload } = parsed.data;

  try {
    const auth = await publicFetch<AuthResponse>("/auth/register", {
      method: "POST",
      body: payload,
    });

    await writeSession(auth);
  } catch (error) {
    return actionError(error, REGISTER_FIELDS);
  }

  redirect(safeRedirectPath(formData.get("next")));
}

/**
 * Signs out.
 *
 * The cookies are cleared whether or not the backend call succeeds: a network
 * failure must not leave a user who clicked "sign out" still signed in. The
 * backend call is what revokes the refresh token server-side, so it is still
 * attempted first.
 */
export async function logout(): Promise<void> {
  const { refreshToken } = await readSession();

  if (refreshToken) {
    try {
      await publicFetch<void>("/auth/logout", {
        method: "POST",
        body: { refreshToken },
      });
    } catch {
      // Already revoked, or the backend is down. Either way, clear locally.
    }
  }

  await clearSession();
  refresh();
}

function fromZod(error: z.ZodError): ActionResult<never> {
  const fields: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    (fields[key] ??= []).push(issue.message);
  }

  return {
    ok: false,
    kind: "validation",
    message: "Please check the highlighted fields.",
    fields,
  };
}
