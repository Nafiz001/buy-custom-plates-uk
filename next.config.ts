import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost", "10.*.*.*", "192.168.*.*", "172.*.*.*", "*.local"],
  images: { unoptimized: true },
};

export default nextConfig;
