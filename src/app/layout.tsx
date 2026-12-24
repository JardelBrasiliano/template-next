import type { Metadata, Viewport } from 'next'
import { connection } from 'next/server'
import type { ReactNode } from 'react'

import { QueryProvider } from '@/providers/QueryProvider'

import './globals.css'

export const metadata: Metadata = {
  title: { default: '[NOME_DO_PROJETO]', template: '%s | [NOME_DO_PROJETO]' },
  description: '[NOME_DO_PROJETO]',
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
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  )
}
