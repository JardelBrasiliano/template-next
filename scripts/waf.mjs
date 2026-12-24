// Lista única do que o WAF bloqueia por caminho: o app nunca serve isto, só varredor pede. Daqui saem
// a expressão para colar na Cloudflare (`pnpm waf:expressao`) e o teste que garante que nenhuma rota
// do app nem arquivo de public/ cai na regra (tests/rotas-waf.test.ts). Mudou a lista? Gere a
// expressão de novo e troque no painel (doc/tecnico/lancamento.md).
import { fileURLToPath } from 'node:url'

/** Extensões de arquivo de servidor, de configuração e de backup. */
export const BLOCKED_EXTENSIONS = [
  '.php',
  '.env',
  '.yml',
  '.yaml',
  '.json',
  '.key',
  '.sql',
  '.py',
  '.rb',
]

/** Começos de caminho que só varredor pede: arquivo oculto (`/.git`, `/.env`) e WordPress. */
export const BLOCKED_PREFIXES = ['/.', '/wp-']

/** Começos que passam mesmo casando com a lista acima. */
export const ALLOWED_PREFIXES = ['/.well-known/', '/_next/']

/**
 * Diz se a regra do WAF bloqueia um caminho. Espelha a expressão de `wafExpression()`.
 * @param {string} path Caminho da URL, como `/wp-login.php`.
 * @returns {boolean}
 */
export function isBlockedByWaf(path) {
  const lower = path.toLowerCase()
  if (ALLOWED_PREFIXES.some((prefix) => lower.startsWith(prefix))) return false
  return (
    BLOCKED_EXTENSIONS.some((extension) => lower.endsWith(extension)) ||
    BLOCKED_PREFIXES.some((prefix) => lower.startsWith(prefix))
  )
}

/**
 * Expressão da regra personalizada da Cloudflare. Usa só `ends_with`, `starts_with` e `lower`: o
 * operador de regex (`matches`) não existe no plano grátis.
 * @returns {string}
 */
export function wafExpression() {
  const path = 'lower(http.request.uri.path)'
  const blocked = [
    ...BLOCKED_EXTENSIONS.map((extension) => `ends_with(${path}, "${extension}")`),
    ...BLOCKED_PREFIXES.map((prefix) => `starts_with(${path}, "${prefix}")`),
  ]
  const allowed = ALLOWED_PREFIXES.map((prefix) => `not starts_with(${path}, "${prefix}")`)
  return `(${blocked.join(' or ')}) and ${allowed.join(' and ')}`
}

/**
 * Filtro da regra de rate limiting: conta todo pedido, menos os arquivos do build e os robôs
 * verificados (Googlebot, Bingbot). No plano grátis o cache também conta, por isso `/_next/` sai.
 * @returns {string}
 */
export function rateLimitExpression() {
  return 'not starts_with(http.request.uri.path, "/_next/") and not cf.client.bot'
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Regra personalizada (Security > WAF > Custom rules), ação Block:\n')
  console.log(wafExpression())
  console.log(
    '\nRate limiting (Security > WAF > Rate limiting rules), por IP, 100 em 10 s, Block:\n',
  )
  console.log(rateLimitExpression())
}
