import type { NextConfig } from 'next'

import { STATIC_SECURITY_HEADERS } from './src/utils/security-headers'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // A CSP leva o nonce da requisição: quem a manda é o proxy.ts (doc/template/CHANGELOG.md).
  headers: async () => [{ source: '/:path*', headers: [...STATIC_SECURITY_HEADERS] }],
}

export default nextConfig
