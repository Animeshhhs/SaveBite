import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Set by frontend/Dockerfile to build a small self-contained server
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
};

export default nextConfig;
