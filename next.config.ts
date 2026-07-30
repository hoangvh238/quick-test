import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // This exercise has its own lockfile while living inside the ZypZap monorepo.
  outputFileTracingRoot: path.join(__dirname),
  images: {
    // Local placeholder SVGs only — the optimizer is off so the exercise needs
    // no network access and no remotePatterns allowlist.
    unoptimized: true,
  },
};

export default nextConfig;
