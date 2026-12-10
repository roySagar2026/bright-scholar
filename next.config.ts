import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enabled only in the Docker build (Linux). Vercel and OpenNext don't need it.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  poweredByHeader: false,
};

export default nextConfig;
