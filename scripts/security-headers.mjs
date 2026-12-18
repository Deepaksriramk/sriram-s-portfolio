// Security headers for every response, in one place. A static export can't send headers
// itself, so they go to the host: out/_headers (Cloudflare Pages, Netlify; written by
// scripts/postbuild.mjs) and vercel.json (Vercel; a unit test keeps it in sync with this file).
//
// Scripts: this header allows inline scripts, and scripts/postbuild.mjs adds a stricter
// per-page policy (a <meta> tag listing the SHA-256 of each inline script on that page).
// Browsers enforce both, so in effect only those exact scripts can run.

/** Origins the contact form talks to (lib/contact.ts). */
export const FORM_ORIGIN = "https://api.web3forms.com";

export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${FORM_ORIGIN}`,
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

/** Headers for every path. */
export const HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/** Long cache for fingerprinted build files (Vercel already does this by itself). */
export const STATIC_CACHE = { path: "/_next/static/*", value: "public, max-age=31536000, immutable" };

/** The Cloudflare Pages / Netlify `_headers` file. */
export function headersFile() {
  const lines = ["/*", ...HEADERS.map((h) => `  ${h.key}: ${h.value}`), "", STATIC_CACHE.path];
  lines.push(`  Cache-Control: ${STATIC_CACHE.value}`, "");
  return lines.join("\n");
}

/** The `headers` section of vercel.json. */
export function vercelHeaders() {
  return [{ source: "/(.*)", headers: HEADERS }];
}

/** The strict per-page policy for inline scripts. */
export function scriptPolicy(hashes) {
  const sources = ["'self'", ...hashes.map((h) => `'sha256-${h}'`)].join(" ");
  return [`script-src ${sources}`, "object-src 'none'", "base-uri 'self'"].join("; ");
}
