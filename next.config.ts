import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.0.108'],
  output: 'export',
  images: { unoptimized: true },
  devIndicators: false,
}
export default nextConfig
