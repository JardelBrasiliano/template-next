/** Opções da Content-Security-Policy que mudam por requisição ou por ambiente. */
export interface ContentSecurityPolicyOptions {
  /** Valor aleatório da requisição, em base64. Só roda o script que traz este valor. */
  nonce: string
  /** `true` em `pnpm dev`: libera o `'unsafe-eval'` que o React usa para mostrar erros. */
  isDev: boolean
  /**
   * Origens que o navegador chama por `fetch` ou WebSocket, além do próprio site.
   * @defaultValue `[]`
   */
  connectSources?: readonly string[]
  /**
   * Origens de imagem carregada direto pelo navegador, além do próprio site e de `next/image`.
   * @defaultValue `[]`
   */
  imageSources?: readonly string[]
}

/**
 * Monta o valor do header `Content-Security-Policy` de uma requisição.
 *
 * @remarks
 * Script só roda com o nonce, e `'strict-dynamic'` estende a permissão ao que ele carrega. Estilo
 * aceita `'unsafe-inline'` porque o `next/image` escreve `style` no elemento. Script de terceiros
 * entra com a origem dele aqui e com o `nonce` lido do header `x-nonce`.
 *
 * @param options - Nonce, ambiente e origens extras de conexão.
 * @returns As diretivas numa linha, separadas por `; `.
 *
 * @example
 * buildContentSecurityPolicy({ nonce: 'abc', isDev: false })
 * // "default-src 'self'; script-src 'self' 'nonce-abc' 'strict-dynamic'; ..."
 */
export function buildContentSecurityPolicy({
  nonce,
  isDev,
  connectSources = [],
  imageSources = [],
}: ContentSecurityPolicyOptions): string {
  const directives: Record<string, readonly string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'blob:', 'data:', ...imageSources],
    'font-src': ["'self'"],
    'connect-src': ["'self'", ...connectSources],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }

  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(' ')}`)
  // Em `pnpm dev` o site é http://localhost: forçar https quebraria os arquivos.
  if (!isDev) policy.push('upgrade-insecure-requests')
  return policy.join('; ')
}

/** Header HTTP fixo, no formato que `headers()` do `next.config.ts` espera. */
export interface StaticHeader {
  /** Nome do header. */
  key: string
  /** Valor do header. */
  value: string
}

/**
 * Headers de segurança que não mudam por requisição. O `next.config.ts` os aplica a toda rota.
 *
 * @remarks
 * O HSTS vale 2 anos e cobre os subdomínios, sem `preload`. Com a Cloudflare na frente, não ligue o
 * HSTS também no painel: o header sairia duplicado. A CSP fica fora daqui porque leva o nonce, e quem
 * a gera é o `proxy.ts`.
 */
export const STATIC_SECURITY_HEADERS: readonly StaticHeader[] = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  { key: 'X-Frame-Options', value: 'DENY' },
]
