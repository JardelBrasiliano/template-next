import Link from 'next/link'
import type { ReactNode } from 'react'

import { CookiePreferences } from '@/@analytics'

import * as S from './styles'

/**
 * Rodapé das páginas públicas, com a política de privacidade e os termos de uso.
 *
 * @remarks
 * A LGPD pede a política fácil de achar: o link fica em toda página do grupo `(publico)`.
 */
export function SiteFooter(): ReactNode {
  return (
    <S.Footer>
      <S.Links>
        <li>
          <Link href="/privacidade">Política de privacidade</Link>
        </li>
        <li>
          <Link href="/termos">Termos de uso</Link>
        </li>
      </S.Links>
      <CookiePreferences />
    </S.Footer>
  )
}
