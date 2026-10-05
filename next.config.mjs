/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
    ],
  },
  webpack: (config) => {
    // Required for @resvg/resvg-js and satori native modules or wasm
    config.externals = [...(config.externals || []), "@resvg/resvg-js"];
    return config;
  },
};

export default nextConfig;
