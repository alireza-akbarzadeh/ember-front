import type { Metadata } from "next";

import { Landing } from "@/components/landing/landing";

export const metadata: Metadata = {
  title: "Ember — Hot Food Delivered in 18 Minutes",
  description:
    "Ember delivers wood-fired, kitchen-hot meals from the best local kitchens in under 18 minutes. Live courier tracking, no cold food, ever.",
  openGraph: {
    title: "Ember — Hot Food Delivered in 18 Minutes",
    description:
      "Kitchen-hot meals from top local kitchens, at your door in 18 minutes. Track every courier live with Ember.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function Home() {
  return <Landing />;
}
