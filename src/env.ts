import * as v from 'valibot'

/**
 * Variáveis que podem ir ao navegador. Toda chave começa com `NEXT_PUBLIC_` e nenhuma é segredo.
 *
 * @remarks
 * Segredo vai em `env.server.ts`. Um teste recusa nome de segredo neste schema.
 */
export const clientEnvSchema = v.object({
  // modulo:supabase
  NEXT_PUBLIC_SUPABASE_URL: v.pipe(v.string(), v.url()),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: v.pipe(v.string(), v.minLength(1)),
  // /modulo:supabase
})

/** Variáveis públicas já conferidas. */
export type ClientEnv = v.InferOutput<typeof clientEnvSchema>

/**
 * Confere variáveis de ambiente contra um schema e lança um erro que diz o que fazer.
 *
 * @param schema - Schema Valibot das variáveis.
 * @param values - Valores lidos de `process.env`.
 * @returns Os valores conferidos.
 * @throws Error com o nome das variáveis inválidas ou ausentes.
 */
export function parseEnv<TSchema extends v.GenericSchema>(
  schema: TSchema,
  values: Record<string, string | undefined>,
): v.InferOutput<TSchema> {
  const result = v.safeParse(schema, values)

  if (result.success) return result.output

  const names = [...new Set(result.issues.map((issue) => v.getDotPath(issue) ?? '?'))]
  throw new Error(
    `Variável de ambiente ausente ou inválida: ${names.join(', ')}. ` +
      'Copie o .env.example para .env.development.local, preencha e reinicie o servidor.',
  )
}

/**
 * Endereço público do site e se ele aparece em buscadores. As duas são opcionais: sem elas, o site
 * abre em `localhost` e não é indexado.
 *
 * @remarks
 * Ficam fora de `clientEnvSchema` porque o build do CI roda sem `.env`. O prefixo `NEXT_PUBLIC_` deixa
 * o `proxy.ts` ler a indexação sem importar o `env.server.ts`.
 */
export const siteEnvSchema = v.object({
  NEXT_PUBLIC_SITE_URL: v.optional(v.union([v.literal(''), v.pipe(v.string(), v.url())]), ''),
  NEXT_PUBLIC_SITE_INDEXABLE: v.optional(v.picklist(['', 'true', 'false']), ''),
})

/** Endereço usado no desenvolvimento e nas prévias que não definem `NEXT_PUBLIC_SITE_URL`. */
const LOCAL_SITE_URL = 'http://localhost:3000'

function readSiteEnv(): v.InferOutput<typeof siteEnvSchema> {
  return parseEnv(siteEnvSchema, {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SITE_INDEXABLE: process.env.NEXT_PUBLIC_SITE_INDEXABLE,
  })
}

/**
 * Diz se o site pode aparecer em buscadores.
 *
 * @remarks
 * Só é `true` com `NEXT_PUBLIC_SITE_INDEXABLE=true`, que vai apenas no ambiente de produção. Prévia,
 * desenvolvimento e CI ficam fora dos buscadores.
 *
 * @returns `true` quando a variável vale `true`.
 * @throws Error quando a variável tem valor fora de `true`, `false` ou vazio.
 */
export function isSiteIndexable(): boolean {
  return readSiteEnv().NEXT_PUBLIC_SITE_INDEXABLE === 'true'
}

/**
 * Endereço público do site, base do canonical, do Open Graph, do sitemap e do robots.
 *
 * @remarks
 * Sem indexação, a variável vazia vira `http://localhost:3000`. Com indexação, a falta do endereço ou
 * um endereço sem `https` quebra o build, para o site não ir ao ar apontando para o lugar errado.
 *
 * @returns A URL do site.
 * @throws Error quando o site é indexável e o endereço falta ou não usa `https`.
 *
 * @example
 * new URL('/sitemap.xml', getSiteUrl()).href
 */
export function getSiteUrl(): URL {
  const env = readSiteEnv()

  if (env.NEXT_PUBLIC_SITE_INDEXABLE !== 'true') {
    return new URL(env.NEXT_PUBLIC_SITE_URL || LOCAL_SITE_URL)
  }
  if (!env.NEXT_PUBLIC_SITE_URL.startsWith('https://')) {
    throw new Error(
      'NEXT_PUBLIC_SITE_INDEXABLE=true pede NEXT_PUBLIC_SITE_URL com https, como ' +
        'https://exemplo.com.br. Preencha no ambiente de produção do host ' +
        '(doc/tecnico/lancamento.md).',
    )
  }
  return new URL(env.NEXT_PUBLIC_SITE_URL)
}

/**
 * Lê e confere as variáveis públicas.
 *
 * @remarks
 * Cada variável é lida pelo nome literal: o Next só embute `NEXT_PUBLIC_*` no código do navegador
 * quando o acesso é `process.env.NOME`. A leitura é preguiçosa, então o app abre sem `.env` até
 * alguém precisar da variável.
 *
 * @returns As variáveis públicas conferidas.
 * @throws Error quando alguma variável falta ou está fora do formato.
 *
 * @example
 * const { NEXT_PUBLIC_SUPABASE_URL } = getClientEnv()
 */
export function getClientEnv(): ClientEnv {
  return parseEnv(clientEnvSchema, {
    // modulo:supabase
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    // /modulo:supabase
  })
}
