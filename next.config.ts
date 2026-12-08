import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // A self-contained server build for the Docker image (no node_modules needed at run time).
  output: "standalone",
};

export default nextConfig;
