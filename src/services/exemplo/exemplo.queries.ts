import { queryOptions } from '@tanstack/react-query'

import { STALE_TIME } from '@/constants/cache'

import { getExemploItems } from './exemplo.api'
import { exemploKeys } from './exemplo.keys'

/**
 * Definições de query do domínio `exemplo`, usadas no prefetch do servidor e na tela.
 *
 * @remarks
 * Declarar a definição uma vez evita chave diferente entre o prefetch e o `useSuspenseQuery`.
 */
export const exemploQueries = {
  list: () =>
    queryOptions({
      queryKey: exemploKeys.lists(),
      queryFn: () => getExemploItems(),
      staleTime: STALE_TIME.operacional,
    }),
}
