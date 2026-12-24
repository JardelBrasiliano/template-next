import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Termos } from '@/features/legal/Termos'

export const metadata: Metadata = {
  title: 'Termos de uso',
  alternates: { canonical: '/termos' },
}

export default function Page(): ReactNode {
  return <Termos />
}
