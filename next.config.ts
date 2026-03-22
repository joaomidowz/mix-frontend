import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.steamstatic.com', // Steam
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'avatars.akamai.steamstatic.com', // Steam (CDN alternativo)
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.dicebear.com', // <--- BOTS DO SEED (O erro atual)
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;
