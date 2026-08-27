import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Login — Ember",
  description: "Sign in to Ember to order kitchen-hot food from local kitchens.",
  // Sign-in pages are worthless in search results and their `?next=` variants
  // are near-infinite. Keep crawlers out.
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const destination = safeRedirectPath(next);
  const carry = destination === "/" ? undefined : destination;

  // Someone with a live session has nothing to do here. Sending them on is
  // what makes a stale bookmark or a back-button press behave sensibly.
  if (await getCurrentUser()) redirect(destination);

  return (
    <AuthShell
      variant="login"
      title="Welcome Back"
      emoji="👋"
      subtitle="Login to continue your food journey"
      footer={
        <>
          Don&rsquo;t have an account?{" "}
          <Link
            href={carry ? `/register?next=${encodeURIComponent(carry)}` : "/register"}
            className="font-semibold text-ember hover:underline"
          >
            Sign up
          </Link>
        </>
      }
    >
      <LoginForm next={carry} />
    </AuthShell>
  );
}
