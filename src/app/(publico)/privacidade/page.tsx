import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Privacidade } from '@/features/legal/Privacidade'

export const metadata: Metadata = {
  title: 'Política de privacidade',
  alternates: { canonical: '/privacidade' },
}

export default function Page(): ReactNode {
  return <Privacidade />
}
