import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// Área logada: fora dos buscadores mesmo em produção. O prefixo de cada rota daqui entra em
// APP_ROUTE_PREFIXES (constants/site.ts), que tira a rota do robots e exige sessão.
export const metadata: Metadata = { robots: { index: false, follow: false } }

type Props = {
  children: ReactNode
}

export default function AppLayout({ children }: Props): ReactNode {
  return children
}
