import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Allow the painter to upload several large photos at once (default is 1 MB).
    serverActions: { bodySizeLimit: "25mb" },
  },
};

export default nextConfig;
