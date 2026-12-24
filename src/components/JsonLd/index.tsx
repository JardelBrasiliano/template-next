import type { ReactNode } from 'react'

/** Props do componente `JsonLd`. */
export interface JsonLdProps {
  /** Objeto schema.org, como o de `buildSiteJsonLd()`. */
  data: Record<string, unknown>
}

/**
 * Escreve dados estruturados (JSON-LD) na página para os buscadores.
 *
 * @remarks
 * Troca `<` por `\u003c` para um texto vindo de cadastro não fechar a tag `script`. A CSP não bloqueia:
 * `application/ld+json` é dado, o navegador não o executa.
 */
export function JsonLd({ data }: JsonLdProps): ReactNode {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
