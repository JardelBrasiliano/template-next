import type { ReactNode } from 'react'

import * as S from './styles'

/** Props do componente `LegalPage`. */
export interface LegalPageProps {
  /** Título da página, como `Política de privacidade`. */
  title: string
  /** Data da última revisão do texto, por extenso. Mude a cada alteração do conteúdo. */
  updatedAt: string
  /** Seções do texto, com `h2`, `p` e `ul`. */
  children: ReactNode
}

/**
 * Moldura das páginas legais: título, data da revisão e o texto com o estilo de leitura.
 *
 * @remarks
 * O texto vem do template com `[MARCADOR]` visível. Troque cada um e revise com quem responde pela
 * parte jurídica antes de publicar.
 */
export function LegalPage({ title, updatedAt, children }: LegalPageProps): ReactNode {
  return (
    <S.Main>
      <S.Title>{title}</S.Title>
      <S.UpdatedAt>Última atualização: {updatedAt}</S.UpdatedAt>
      {children}
    </S.Main>
  )
}
