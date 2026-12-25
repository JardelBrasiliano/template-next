import { environmentManager, QueryClient } from '@tanstack/react-query'
import { cache } from 'react'

import { STALE_TIME } from '@/constants/cache'

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_TIME.operacional },
      // No padrão da biblioteca, sem internet a gravação fica pausada: a tela não sai de "Salvando" e o
      // envio acontece sozinho quando a rede volta.
      mutations: { networkMode: 'always' },
    },
  })
}

// No servidor, nunca variável de módulo: ela viveria entre requisições de pessoas diferentes.
const getServerQueryClient = cache(makeQueryClient)

let browserQueryClient: QueryClient | undefined

/**
 * Devolve o `QueryClient` da requisição atual, no servidor, ou o único do navegador.
 *
 * @remarks
 * No servidor o cliente é novo a cada requisição (`React.cache`), então o dado de uma pessoa nunca
 * aparece para outra. No navegador é um só, criado na primeira chamada. Não crie cliente com
 * `new QueryClient()` em tela nem em `useState`: use esta função no prefetch e no `QueryProvider`.
 *
 * Sem internet, a gravação falha na hora e a tela mostra a mensagem de erro.
 *
 * @returns O cliente com `staleTime` padrão de `STALE_TIME.operacional`.
 */
export function getQueryClient(): QueryClient {
  if (environmentManager.isServer()) return getServerQueryClient()

  browserQueryClient ??= makeQueryClient()
  return browserQueryClient
}
