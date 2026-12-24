'use client'

import type { ReactNode } from 'react'

import { getMeasurementId } from '../config'
import { reviewConsent } from '../consent'
import * as S from './styles'

/**
 * Botão do rodapé que reabre a pergunta dos cookies. A LGPD pede que desistir seja tão fácil quanto
 * aceitar.
 */
export function CookiePreferences(): ReactNode {
  if (getMeasurementId() === null) return null
  return (
    <S.Button type="button" onClick={(event) => reviewConsent(event.currentTarget)}>
      Preferências de cookies
    </S.Button>
  )
}
