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
