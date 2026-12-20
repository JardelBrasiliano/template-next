'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { getQueryClient } from './query-client'

/** Props do {@link QueryProvider}. */
export interface QueryProviderProps {
  /** Árvore que pode usar os hooks do TanStack Query. */
  children: ReactNode
}

/**
 * Disponibiliza o `QueryClient` do navegador para as telas.
 *
 * @remarks
 * Fica uma vez só, no layout raiz. O cliente vem de `getQueryClient`, a mesma função que o prefetch
 * das páginas usa no servidor.
 */
export function QueryProvider({ children }: QueryProviderProps): ReactNode {
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>
}
