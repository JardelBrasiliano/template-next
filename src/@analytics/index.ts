import type { ReactNode } from 'react'

/**
 * Lugar da medição de uso no layout raiz. Vazio: o módulo `analytics` está desligado.
 *
 * @remarks
 * Ligue com `/configurar`, que troca esta pasta pela versão completa.
 */
export function Analytics(): ReactNode {
  return null
}

/** Lugar do botão que reabre a escolha de cookies, no rodapé. Vazio com o módulo desligado. */
export function CookiePreferences(): ReactNode {
  return null
}
