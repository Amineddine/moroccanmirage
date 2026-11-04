import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first (smallest), WebP for browsers without it.
    formats: ["image/avif", "image/webp"],
    // The web derivatives are at most 2400px wide, so nothing above 2048 is ever useful.
    deviceSizes: [384, 640, 750, 828, 1080, 1200, 1600, 2048],
    imageSizes: [96, 128, 256],
    // Photographs are replaced under new names, never edited in place.
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
