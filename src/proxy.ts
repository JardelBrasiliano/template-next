import { createServerClient } from '@supabase/ssr'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { getClientEnv } from '@/env'

/** Rota para onde vai quem chega a uma área logada sem sessão. */
const SIGN_IN_PATH = '/entrar'

/** Começo das rotas que exigem sessão. Vazio no template: acrescente ao criar a área logada. */
const PROTECTED_PREFIXES: readonly string[] = []

/**
 * Diz se uma rota exige sessão.
 *
 * @param pathname - Caminho da URL, como `/painel/itens`.
 * @param prefixes - Começos de rota protegidos. Padrão: a lista deste arquivo.
 * @returns `true` quando o caminho é um dos prefixos ou está abaixo dele.
 *
 * @example
 * requiresSession('/painel/itens', ['/painel']) // true
 */
export function requiresSession(
  pathname: string,
  prefixes: readonly string[] = PROTECTED_PREFIXES,
): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

/**
 * Renova o cookie de sessão e leva para `/entrar` quem chega sem sessão a uma rota protegida.
 *
 * @remarks
 * É filtro de navegação, não de segurança: quem autoriza é a RLS. Usa `getClaims()`, que valida o
 * token, e nunca `getSession()`, que só lê o cookie. Sem nenhuma rota protegida e sem `.env`, o
 * proxy não faz nada, para o projeto recém-criado abrir.
 *
 * @param request - Requisição que o Next entrega.
 * @returns A resposta que segue para a rota, ou o redirecionamento.
 * @throws Error quando há rota protegida e as variáveis do Supabase não estão preenchidas.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  if (PROTECTED_PREFIXES.length === 0 && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.next()
  }

  const env = getClientEnv()
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        // O cookie renovado vai para a requisição (a página o lê) e para a resposta (o navegador o
        // guarda). Os cabeçalhos impedem que um CDN guarde resposta com cookie de sessão.
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value))
        },
      },
    },
  )

  const { data } = await supabase.auth.getClaims()

  if (data?.claims || !requiresSession(request.nextUrl.pathname)) return response

  const redirect = NextResponse.redirect(new URL(SIGN_IN_PATH, request.url))
  // Sem isto, o navegador ficaria com o cookie vencido.
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  return redirect
}

/** Todas as rotas, menos arquivo estático e imagem. O Next lê em build: precisa ser constante. */
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)'],
}
