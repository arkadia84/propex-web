import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old address of the example project, kept for links already shared.
  redirects: async () => [
    { source: "/project/the-ocean-views", destination: "/project/contoh-residences", permanent: false },
  ],
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
