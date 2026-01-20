import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* 1. Required for pdf2json and other Node-only libraries */
  experimental: {
    serverComponentsExternalPackages: ["pdf2json"],
  },

  /* 2. Required to display Clerk user profile images */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.clerk.com",
      },
      {
        protocol: "https",
        hostname: "*.clerk.accounts.dev",
      },
    ],
  },
};

export default nextConfig;