import type { NextConfig } from "next";
const config: NextConfig = {
  output: "standalone",
  trailingSlash: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [60, 75],
    minimumCacheTTL: 2_678_400,
  },
  // Keep the small shared styles in the initial response, avoiding CSS request waterfalls.
  experimental: { inlineCss: true },
};
export default config;
