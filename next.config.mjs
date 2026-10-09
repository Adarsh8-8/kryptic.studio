/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['googleapis'],
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
