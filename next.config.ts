import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{
      protocol: 'https',
      hostname: 'assets.coingecko.com',
      port: '',
    }]
  },
};

export default nextConfig;
