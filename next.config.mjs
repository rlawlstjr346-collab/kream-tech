/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cloudflare Pages: fully static bundle in out/
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
