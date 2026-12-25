'use client'

import Link from 'next/link'
import { type ReactNode, useEffect, useRef } from 'react'

import { Button } from '@design-system'

import { saveConsent, useConsent } from '../consent'
import * as S from './styles'

/**
 * Pergunta se a pessoa aceita os cookies de medição.
 *
 * @remarks
 * Os dois botões têm o mesmo peso visual, e não há opção marcada antes: recusar é tão fácil quanto
 * aceitar. Aparece até a resposta, e de novo quando o rodapé pede.
 */
export function ConsentBanner(): ReactNode {
  const { choice, isReviewing } = useConsent()
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (isReviewing) ref.current?.focus()
  }, [isReviewing])

  if (choice !== null && !isReviewing) return null

  return (
    <S.Root ref={ref} tabIndex={-1} aria-label="Cookies">
      <S.Text>
        Podemos usar cookies para saber quais páginas funcionam bem? Sem o seu sim, nada é medido.
        Você pode mudar de ideia no rodapé do site.{' '}
        <Link href="/privacidade">Política de privacidade</Link>
      </S.Text>
      <S.Actions>
        <Button variant="secondary" onClick={() => saveConsent('denied')}>
          Recusar
        </Button>
        <Button variant="secondary" onClick={() => saveConsent('granted')}>
          Aceitar
        </Button>
      </S.Actions>
    </S.Root>
  )
}
