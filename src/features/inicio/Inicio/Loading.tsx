import type { ReactNode } from 'react'

import * as S from './styles'

/** Estado de carregamento da tela inicial, mostrado enquanto a lista não chega. */
export function Loading(): ReactNode {
  return (
    <S.Main aria-busy="true">
      <S.Lead role="status">Carregando…</S.Lead>
    </S.Main>
  )
}
