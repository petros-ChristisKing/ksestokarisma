import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Product photos are resized in the browser before upload,
  // so we serve them straight from Supabase storage.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Security settings sent with every page (checked at securityheaders.com).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Always HTTPS, for a year.
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          // No other site may show ours inside a frame (stops look-alike scam pages).
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
          // Browsers must not guess file types.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Other sites see only that the visitor came from ksestokarisma.gr, not the full page.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Camera only for our own photo uploads; no microphone; location only for our own «Κοντά μου» later.
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(self), interest-cohort=()" },
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;

// Lets `next dev` use Cloudflare bindings locally.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
