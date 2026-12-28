import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.0.108', '192.168.100.57'],
  output: 'export',
  images: { unoptimized: true },
  devIndicators: false,
}
export default nextConfig
