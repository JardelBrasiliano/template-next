import type { Metadata, Viewport } from 'next'
import { connection } from 'next/server'
import type { ReactNode } from 'react'

import { Analytics } from '@/@analytics'
import { QueryProvider } from '@/providers/QueryProvider'
import { buildRootMetadata } from '@/utils/seo'

import './globals.css'

// Nome, descrição e Open Graph vêm de constants/site.ts; a indexação, do ambiente.
export function generateMetadata(): Metadata {
  return buildRootMetadata()
}

// As cores da barra do navegador repetem o token `surface.sunken` (claro e escuro): mude juntas.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f5f4' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1012' },
  ],
}

type Props = {
  children: ReactNode
}

export default async function RootLayout({ children }: Props): Promise<ReactNode> {
  // Renderiza na requisição: página estática sai sem o nonce, e a CSP bloquearia os scripts dela.
  await connection()

  return (
    <html lang="pt-BR">
      <body>
        <Analytics />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  )
}
