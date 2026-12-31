import type { NextConfig } from "next";

const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  // Standalone output is ideal for Docker; Vercel handles its own build output automatically
  output: process.env.VERCEL ? undefined : "standalone",
  serverExternalPackages: ["@libsql/client"],
  allowedDevOrigins,
  experimental: {
    serverActions: {
      bodySizeLimit: "16mb",
    },
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
