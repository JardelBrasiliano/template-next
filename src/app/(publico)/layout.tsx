import type { ReactNode } from 'react'

import { JsonLd } from '@/components/JsonLd'
import { SiteFooter } from '@/components/SiteFooter'
import { buildSiteJsonLd } from '@/utils/seo'

type Props = {
  children: ReactNode
}

// Páginas que os buscadores leem. Rota nova aqui entra também em PUBLIC_ROUTES (constants/site.ts).
export default function PublicLayout({ children }: Props): ReactNode {
  return (
    <>
      <JsonLd data={buildSiteJsonLd()} />
      {children}
      <SiteFooter />
    </>
  )
}
