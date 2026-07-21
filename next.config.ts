import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow googleapis in server components
  serverExternalPackages: ['googleapis'],
};

export default nextConfig;
