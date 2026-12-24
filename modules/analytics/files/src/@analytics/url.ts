/** Parâmetros de rota, como o `useParams` do Next devolve. */
export type RouteParams = Readonly<Record<string, string | readonly string[] | undefined>>

/**
 * Troca o valor de cada parâmetro da rota pelo nome dele, para o id de uma pessoa ou de um pedido não
 * ir para o Google.
 *
 * @remarks
 * `slug` fica como está: por convenção, é conteúdo público, e saber qual texto foi lido é útil.
 *
 * @param pathname - Caminho atual, do `usePathname`.
 * @param params - Parâmetros da rota, do `useParams`.
 * @returns O caminho sem ids.
 *
 * @example
 * cleanPath('/pedidos/8f3a', { id: '8f3a' }) // '/pedidos/[id]'
 */
export function cleanPath(pathname: string, params: RouteParams): string {
  const names = new Map<string, string>()
  for (const [name, value] of Object.entries(params)) {
    if (name === 'slug' || value === undefined) continue
    for (const part of typeof value === 'string' ? [value] : value) names.set(part, `[${name}]`)
  }
  return pathname
    .split('/')
    .map((segment) => names.get(segment) ?? segment)
    .join('/')
}

/**
 * Mantém só as `utm_*` da busca, que dizem de onde a visita veio. O resto pode ter texto digitado ou
 * código de login.
 *
 * @param search - `location.search`, com ou sem `?`.
 * @returns A busca limpa, com `?`, ou texto vazio.
 */
export function keepCampaign(search: string): string {
  const kept = [...new URLSearchParams(search)].filter(([name]) => name.startsWith('utm_'))
  return kept.length > 0 ? `?${new URLSearchParams(kept)}` : ''
}
