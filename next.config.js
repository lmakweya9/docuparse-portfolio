/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  // TODO(Integration): revert once the SWC binary issue is resolved; this
  // keeps the production build working in this environment.
  swcMinify: false,
};

module.exports = nextConfig;
