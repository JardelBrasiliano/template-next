'use client'

import type { ReactNode } from 'react'

import { Button } from '@design-system'

import * as S from './styles'

/** Props do {@link ErrorScreen}. */
export interface ErrorScreenProps {
  /** Tenta de novo: no `error.tsx`, repasse o `retry` que o Next entrega. */
  onRetry: () => void
}

/**
 * Mostra a falha de uma tela inteira e oferece tentar de novo.
 *
 * @remarks
 * Cada `error.tsx` reusa este componente. Ele não mostra a mensagem técnica do erro.
 */
export function ErrorScreen({ onRetry }: ErrorScreenProps): ReactNode {
  return (
    <S.Main role="alert">
      <S.Title>Não foi possível carregar esta página</S.Title>
      <S.Text>Confira sua conexão e tente de novo.</S.Text>
      <Button onClick={onRetry}>Tentar de novo</Button>
    </S.Main>
  )
}
