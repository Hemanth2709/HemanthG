import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/** `next dev` only: the local WebIntel server (see src/app/layout.tsx). */
const webIntelDev = isDev ? " http://localhost:3000" : "";

/** `next dev` only: its bundles are evaluated with eval(), so hydration needs it. */
const evalDev = isDev ? " 'unsafe-eval'" : "";

/**
 * Security headers for every response (docs/portfolio-build/10-security-posture.md).
 *
 * The site is statically generated (ISR), so a per-request CSP nonce is not
 * available: Next.js App Router hydration uses inline scripts, which need
 * 'unsafe-inline' in script-src. Inline styles are used by React Flow and
 * the 3D labels. Everything else is locked to this origin.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${evalDev}${webIntelDev}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${webIntelDev}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Inline the (small) global stylesheet into the HTML: removes the
    // only render-blocking request on the critical path.
    inlineCss: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
