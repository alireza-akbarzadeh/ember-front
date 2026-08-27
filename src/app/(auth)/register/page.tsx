import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Create an account — Ember",
  description: "Create an Ember account and order from the kitchens closest to your fire.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;
  const destination = safeRedirectPath(next);
  const carry = destination === "/" ? undefined : destination;

  if (await getCurrentUser()) redirect(destination);

  return (
    <AuthShell
      variant="register"
      title="Create Account"
      emoji="😋"
      subtitle="Join thousands of food lovers today"
      back
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={carry ? `/login?next=${encodeURIComponent(carry)}` : "/login"}
            className="font-semibold text-ember hover:underline"
          >
            Login
          </Link>
        </>
      }
    >
      <RegisterForm next={carry} />
    </AuthShell>
  );
}
