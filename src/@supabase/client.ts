import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

import { getClientEnv } from '@/env'

import type { Database } from './database.types'

/** Cliente do Supabase tipado com o banco. É o tipo do parâmetro `db` dos services. */
export type DbClient = SupabaseClient<Database>

/**
 * Cria o cliente do Supabase para o navegador.
 *
 * @remarks
 * Só `services/` usa. No servidor, passe o cliente de `@/@supabase/server`: este não enxerga o
 * cookie de sessão de lá, e a busca volta vazia, sem erro.
 *
 * @returns O cliente do navegador, reaproveitado entre chamadas.
 * @throws Error quando a URL ou a chave publishable não estão preenchidas.
 */
export function createClient(): DbClient {
  const env = getClientEnv()

  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  )
}
