import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  // 图片域名白名单
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: '**', // 允许所有域名（开发环境）
      },
    ],
  },
};

export default nextConfig;
