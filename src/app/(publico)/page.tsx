import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Suspense } from 'react'

import { Inicio } from '@/features/inicio/Inicio'
import { Loading } from '@/features/inicio/Inicio/Loading'
import { getQueryClient } from '@/providers/QueryProvider/query-client'
import { exemploQueries } from '@/services/exemplo'

// O título é o do layout. Toda página pública declara o canonical dela.
export const metadata: Metadata = { alternates: { canonical: '/' } }

export default async function Page(): Promise<ReactNode> {
  const queryClient = getQueryClient()

  // Se o prefetch falhar, a tela busca de novo no navegador e o erro cai no error.tsx.
  await queryClient.query(exemploQueries.list()).catch(() => undefined)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<Loading />}>
        <Inicio />
      </Suspense>
    </HydrationBoundary>
  )
}
