import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Cloudflare injects two scripts into the live site: one from this site that
// decodes protected email addresses, and the Web Analytics beacon, which loads
// from static.cloudflareinsights.com and reports to cloudflareinsights.com.
// Everything else comes from this site.
const cloudflareAnalyticsScript = "https://static.cloudflareinsights.com";
const cloudflareAnalyticsReports = "https://cloudflareinsights.com";

// Next.js and React need inline scripts and styles, so those are allowed; a
// nonce-based policy would remove that but would stop the home page being
// prerendered.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${cloudflareAnalyticsScript}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${cloudflareAnalyticsReports}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Without includeSubDomains, so other zerodriftcloud.com hosts are unaffected.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
