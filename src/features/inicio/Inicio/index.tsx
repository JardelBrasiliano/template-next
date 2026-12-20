'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { exemploQueries } from '@/services/exemplo'

import { Empty } from './Empty'
import * as S from './styles'

/**
 * Tela inicial do template: mostra a lista do service `exemplo`.
 *
 * @remarks
 * Lê com `useSuspenseQuery`, então precisa de um `<Suspense>` acima e de um `error.tsx` na rota. O
 * dado chega hidratado pelo prefetch da `page.tsx`. Troque por a primeira tela do produto.
 */
export function Inicio(): ReactNode {
  const { data: items } = useSuspenseQuery(exemploQueries.list())

  return (
    <S.Main>
      <S.Title>[NOME_DO_PROJETO]</S.Title>
      <S.Lead>Template pronto. Rode /briefing no Claude Code para começar o produto.</S.Lead>
      {items.length === 0 ? (
        <Empty />
      ) : (
        <S.List>
          {items.map((item) => (
            <S.Item key={item.id}>
              <span className={S.itemTitle}>{item.title}</span>
            </S.Item>
          ))}
        </S.List>
      )}
    </S.Main>
  )
}
