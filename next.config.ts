import type { NextConfig } from "next";

const mediaBase = process.env.NEXT_PUBLIC_MEDIA_BASE_URL
  ? new URL(process.env.NEXT_PUBLIC_MEDIA_BASE_URL)
  : null;

const nextConfig: NextConfig = {
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  poweredByHeader: false,
  images: {
    localPatterns: [{ pathname: "/media/**" }],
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
};

export default nextConfig;
