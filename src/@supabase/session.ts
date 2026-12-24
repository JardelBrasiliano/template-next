import { createServerClient } from '@supabase/ssr'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { APP_ROUTE_PREFIXES } from '@/constants/site'
import { getClientEnv } from '@/env'

/** Rota para onde vai quem chega a uma área logada sem sessão. */
const SIGN_IN_PATH = '/entrar'

/** Começo das rotas que exigem sessão: as do grupo `(app)`, listadas em `constants/site.ts`. */
const PROTECTED_PREFIXES = APP_ROUTE_PREFIXES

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
 * Origens do banco que o navegador chama: a API por `https` e o realtime por `wss`.
 *
 * @param url - URL do projeto, de `NEXT_PUBLIC_SUPABASE_URL`. Vazia ou inválida não gera origem.
 * @returns As duas origens, para o `connect-src` da CSP.
 *
 * @example
 * databaseConnectSources('https://abc.supabase.co') // ['https://abc.supabase.co', 'wss://abc.supabase.co']
 */
export function databaseConnectSources(url: string | undefined): string[] {
  if (!url || !URL.canParse(url)) return []
  const { origin, host, protocol } = new URL(url)
  return [origin, `${protocol === 'https:' ? 'wss' : 'ws'}://${host}`]
}

/**
 * Origem do banco para o `img-src` da CSP: imagem pública do Storage carregada direto pelo navegador.
 *
 * @param url - URL do projeto, de `NEXT_PUBLIC_SUPABASE_URL`. Vazia ou inválida não gera origem.
 * @returns A origem `https` (ou `http` no banco local), ou lista vazia.
 */
export function databaseImageSources(url: string | undefined): string[] {
  return databaseConnectSources(url).slice(0, 1)
}

/**
 * Renova o cookie de sessão e leva para `/entrar` quem chega sem sessão a uma rota protegida.
 *
 * @remarks
 * É filtro de navegação, não de segurança: quem autoriza é a RLS. Usa `getClaims()`, que valida o
 * token, e nunca `getSession()`, que só lê o cookie. Sem nenhuma rota protegida e sem `.env`, devolve
 * a resposta como veio, para o projeto recém-criado abrir.
 *
 * @param request - Requisição que o Next entrega ao `proxy.ts`.
 * @param response - Resposta que o proxy já montou.
 * @param forward - Monta de novo a resposta que segue para a rota, com os cookies atuais da requisição.
 * @returns A resposta que segue para a rota, ou o redirecionamento.
 * @throws Error quando há rota protegida e as variáveis do Supabase não estão preenchidas.
 */
export async function updateSession(
  request: NextRequest,
  response: NextResponse,
  forward: () => NextResponse,
): Promise<NextResponse> {
  if (PROTECTED_PREFIXES.length === 0 && !process.env.NEXT_PUBLIC_SUPABASE_URL) return response

  const env = getClientEnv()
  let current = response
  let sessionHeaders: Record<string, string> = {}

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
          current = forward()
          cookiesToSet.forEach(({ name, value, options }) =>
            current.cookies.set(name, value, options),
          )
          sessionHeaders = headers
          Object.entries(headers).forEach(([name, value]) => current.headers.set(name, value))
        },
      },
    },
  )

  const { data } = await supabase.auth.getClaims()

  if (data?.claims || !requiresSession(request.nextUrl.pathname)) return current

  const redirect = NextResponse.redirect(new URL(SIGN_IN_PATH, request.url))
  // Sem isto, o navegador ficaria com o cookie vencido, e um CDN poderia guardar o redirecionamento.
  current.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  Object.entries(sessionHeaders).forEach(([name, value]) => redirect.headers.set(name, value))
  return redirect
}
