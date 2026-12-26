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
    // Keep static export within the build runner's memory budget. Parallel
    // page-data workers can otherwise be killed partway through generation.
    cpus: 1,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
