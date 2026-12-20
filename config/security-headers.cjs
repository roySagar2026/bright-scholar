/**
 * @typedef {Object} HeaderOptions
 * @property {boolean} isDev
 * @property {string} appEnv
 * @property {string | null} mediaOrigin
 * @property {boolean} reportOnly
 */

/** @param {Pick<HeaderOptions, "isDev" | "appEnv" | "mediaOrigin">} options */
function buildCsp({ isDev, appEnv, mediaOrigin }) {
  const directives = {
    "default-src": ["'self'"],
    // Next.js needs inline bootstrap scripts. Everything else below is kept strict.
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      "https://challenges.cloudflare.com",
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...(mediaOrigin ? [mediaOrigin] : [])],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      "https://challenges.cloudflare.com",
      ...(isDev ? ["ws:", "wss:"] : []),
    ],
    "frame-src": [
      "https://challenges.cloudflare.com",
      "https://www.google.com",
      "https://maps.google.com",
    ],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  const parts = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  // Would break testing the production build over plain http://localhost.
  if (!isDev && appEnv !== "local") parts.push("upgrade-insecure-requests");
  return parts.join("; ");
}

/** @param {HeaderOptions} options */
function buildSecurityHeaders(options) {
  const common = [
    {
      key: options.reportOnly ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy",
      value: buildCsp(options),
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
  if (!options.isDev) {
    common.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" });
  }

  const privateArea = [
    { key: "X-Robots-Tag", value: "noindex, nofollow" },
    { key: "Cache-Control", value: "no-store" },
  ];

  return [
    { source: "/:path*", headers: common },
    { source: "/admin/:path*", headers: privateArea },
    { source: "/preview/:path*", headers: privateArea },
  ];
}

module.exports = { buildCsp, buildSecurityHeaders };
