import type { NextConfig } from "next";

/**
 * Response headers applied to every route.
 *
 * Deliberately no `Content-Security-Policy` here: a CSP strict enough to be
 * worth having needs a per-request nonce threaded through `proxy.ts` and the
 * root layout, and a half-strict one (`unsafe-inline`) buys nothing. Add it as
 * its own change, with the nonce plumbing, rather than as a line in this file.
 */
const securityHeaders = [
  // Stops a browser from second-guessing a declared content type — the
  // ingredient that turns an uploaded ".png" into executable script.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Referrers leak URLs, and URLs here carry search terms and order ids.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=()" },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },

  /**
   * Rewrites barrel imports to deep ones, so importing three icons pulls in
   * three modules rather than the whole index. Next.js applies this to a
   * built-in list already; these are the packages in this app that are not on
   * it.
   */
  experimental: {
    optimizePackageImports: ["radix-ui", "motion", "lucide-react"],
  },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
