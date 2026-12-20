import 'server-only'
import * as v from 'valibot'

import { parseEnv } from './env'

/**
 * Variáveis só do servidor: segredos e chaves de API. Nunca com prefixo `NEXT_PUBLIC_`.
 *
 * @remarks
 * O `import 'server-only'` quebra o build se um Client Component importar este arquivo.
 * Acrescente cada segredo aqui e no `.env.example`, por exemplo `EMAIL_API_KEY: v.string()`.
 */
export const serverEnvSchema = v.object({})

/** Variáveis do servidor já conferidas. */
export type ServerEnv = v.InferOutput<typeof serverEnvSchema>

/**
 * Lê e confere as variáveis do servidor.
 *
 * @returns As variáveis do servidor conferidas.
 * @throws Error quando alguma variável falta ou está fora do formato.
 */
export function getServerEnv(): ServerEnv {
  return parseEnv(serverEnvSchema, {})
}
