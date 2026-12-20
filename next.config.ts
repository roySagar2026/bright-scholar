import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./config/security-headers.cjs";

const mediaBase = process.env.NEXT_PUBLIC_MEDIA_BASE_URL
  ? new URL(process.env.NEXT_PUBLIC_MEDIA_BASE_URL)
  : null;

const nextConfig: NextConfig = {
  // Enabled only in the Docker build (Linux). Vercel and OpenNext don't need it.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: mediaBase
      ? [
          {
            protocol: mediaBase.protocol.replace(":", "") as "http" | "https",
            hostname: mediaBase.hostname,
            port: mediaBase.port,
            pathname: "/**",
          },
        ]
      : [],
  },
  async headers() {
    return buildSecurityHeaders({
      isDev: process.env.NODE_ENV !== "production",
      appEnv: process.env.APP_ENV ?? "local",
      mediaOrigin: mediaBase?.origin ?? null,
      reportOnly: process.env.CSP_REPORT_ONLY === "true",
    });
  },
};

export default nextConfig;
