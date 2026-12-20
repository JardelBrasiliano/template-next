import 'server-only'
import { createServerClient as createSsrClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

import { getClientEnv } from '@/env'

import type { DbClient } from './client'
import type { Database } from './database.types'

/**
 * Cria o cliente do Supabase para o servidor, ligado aos cookies da requisição.
 *
 * @remarks
 * O prefetch da página passa este cliente ao service. Crie um por requisição, nunca em variável de
 * módulo. Server Component não grava cookie: quem renova a sessão é o `proxy.ts`.
 *
 * @returns O cliente do servidor para a requisição atual.
 * @throws Error quando a URL ou a chave publishable não estão preenchidas.
 *
 * @example
 * const db = await createServerClient()
 */
export async function createServerClient(): Promise<DbClient> {
  // Antes do env, de propósito: `cookies()` torna a rota dinâmica, e o build não tenta gerá-la sem
  // as variáveis.
  const cookieStore = await cookies()
  const env = getClientEnv()

  return createSsrClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Chamado de um Server Component, onde gravar cookie não é permitido.
          }
        },
      },
    },
  )
}
