import { describe, expect, it } from "vitest";
import { buildCsp, buildSecurityHeaders } from "./security-headers.cjs";

const prod = { isDev: false, appEnv: "production", mediaOrigin: null, reportOnly: false };

const headerValue = (headers: { key: string; value: string }[], key: string) =>
  headers.find((header) => header.key === key)?.value;

describe("buildCsp", () => {
  it("locks down plugins, base tags, forms and framing", () => {
    const csp = buildCsp(prod);
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("allows only Turnstile and Google Maps to be embedded or called", () => {
    const csp = buildCsp(prod);
    expect(csp).toContain(
      "frame-src https://challenges.cloudflare.com https://www.google.com https://maps.google.com",
    );
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com");
  });

  it("never allows eval or websockets in production", () => {
    const csp = buildCsp(prod);
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toContain("ws:");
  });

  it("allows eval and websockets for the dev server only", () => {
    const csp = buildCsp({ ...prod, isDev: true });
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("ws: wss:");
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("adds the media CDN to img-src", () => {
    expect(buildCsp({ ...prod, mediaOrigin: "https://media.example.com" })).toContain(
      "img-src 'self' data: blob: https://media.example.com",
    );
  });

  it("upgrades insecure requests everywhere except local", () => {
    expect(buildCsp(prod)).toContain("upgrade-insecure-requests");
    expect(buildCsp({ ...prod, appEnv: "local" })).not.toContain("upgrade-insecure-requests");
  });
});

describe("buildSecurityHeaders", () => {
  const [all, admin, preview] = buildSecurityHeaders(prod);

  it("sends the standard protective headers on every path", () => {
    expect(all?.source).toBe("/:path*");
    expect(headerValue(all?.headers ?? [], "X-Content-Type-Options")).toBe("nosniff");
    expect(headerValue(all?.headers ?? [], "X-Frame-Options")).toBe("DENY");
    expect(headerValue(all?.headers ?? [], "Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(headerValue(all?.headers ?? [], "Permissions-Policy")).toContain("camera=()");
  });

  it("sends HSTS in production builds but not in dev", () => {
    expect(headerValue(all?.headers ?? [], "Strict-Transport-Security")).toContain("max-age=");
    const dev = buildSecurityHeaders({ ...prod, isDev: true })[0];
    expect(headerValue(dev?.headers ?? [], "Strict-Transport-Security")).toBeUndefined();
  });

  it("switches to report-only mode on request", () => {
    const report = buildSecurityHeaders({ ...prod, reportOnly: true })[0];
    expect(headerValue(report?.headers ?? [], "Content-Security-Policy-Report-Only")).toBeDefined();
    expect(headerValue(report?.headers ?? [], "Content-Security-Policy")).toBeUndefined();
  });

  it("keeps admin and preview out of search and caches", () => {
    for (const rule of [admin, preview]) {
      expect(headerValue(rule?.headers ?? [], "X-Robots-Tag")).toBe("noindex, nofollow");
      expect(headerValue(rule?.headers ?? [], "Cache-Control")).toBe("no-store");
    }
  });
});
