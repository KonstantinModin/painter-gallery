import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Allow the painter to upload several large photos at once (default is 1 MB).
    serverActions: { bodySizeLimit: "25mb" },
    // Keep upgrade reminders on the security-advisory policy.
    agentUpgrade: "security",
  },
};

export default nextConfig;
