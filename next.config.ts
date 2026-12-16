import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Vercel restores `.next/cache` from the previous deployment. With
    // Turbopack's build cache on, that restore can ship the last commit's
    // compiled CSS under a new HTML shell. Compiling CSS from source keeps
    // the nik.co rules in the bundle. Same fix as tink-basel PR 3.
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
