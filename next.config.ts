import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentUpgrade: "latest",
  },
  images: {
    remotePatterns: [
      {
        // Enables profile pic to be displayed for users using Github OAUTH
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        port: "",
        pathname: "/u/*",
      },
    ],
  },
};

export default nextConfig;
