import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  distDir: "dist",
  // Route contracts and canonical URLs are normalized to a trailing slash by
  // the engine, so the exported file layout has to match them exactly.
  trailingSlash: true,
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    // Static export starts a second worker pool after page generation. Keep
    // that pool serial so low-memory build runners cannot be exhausted by
    // multiple export workers processing the route graph concurrently.
    cpus: 1,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
