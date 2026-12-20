import Link from 'next/link'
import type { ReactNode } from 'react'

import * as S from './styles'

/** Mostra que o endereço não existe e leva de volta ao início. Reusado por todo `not-found.tsx`. */
export function NotFoundScreen(): ReactNode {
  return (
    <S.Main>
      <S.Title>Página não encontrada</S.Title>
      <S.Text>O endereço pode ter mudado ou estar incompleto.</S.Text>
      <Link href="/">Ir para o início</Link>
    </S.Main>
  )
}
