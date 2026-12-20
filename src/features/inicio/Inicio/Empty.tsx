import type { ReactNode } from 'react'

import * as S from './styles'

/** Estado vazio da lista: a busca deu certo, mas não há item. */
export function Empty(): ReactNode {
  return <S.Lead>Nenhum item ainda. O primeiro aparece aqui assim que for criado.</S.Lead>
}
