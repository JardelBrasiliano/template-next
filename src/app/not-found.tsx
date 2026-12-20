import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { NotFoundScreen } from '@/components/NotFoundScreen'

export const metadata: Metadata = { title: 'Página não encontrada' }

export default function NotFound(): ReactNode {
  return <NotFoundScreen />
}
