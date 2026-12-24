import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { ANALYTICS_CONNECT_SOURCES, ANALYTICS_IMAGE_SOURCES } from '@/@analytics/csp'
// modulo:supabase
import { databaseConnectSources, databaseImageSources, updateSession } from '@/@supabase/session'
// /modulo:supabase
import { isSiteIndexable } from '@/env'
import { buildContentSecurityPolicy } from '@/utils/security-headers'

/**
 * Passo do proxy que pode trocar a resposta, como a renovação de sessão.
 *
 * @param request - Requisição que o Next entrega.
 * @param response - Resposta montada até aqui.
 * @param forward - Monta de novo a resposta que segue para a rota, com o nonce e a CSP.
 * @returns A resposta para o próximo passo.
 */
export type ProxyStep = (
  request: NextRequest,
  response: NextResponse,
  forward: () => NextResponse,
) => NextResponse | Promise<NextResponse>

/** Passos que rodam depois da CSP, em ordem. */
const STEPS: readonly ProxyStep[] = [
  // modulo:supabase
  updateSession,
  // /modulo:supabase
]

/** Origens extras que o navegador chama por `fetch` ou WebSocket. */
const CONNECT_SOURCES: readonly string[] = [
  ...ANALYTICS_CONNECT_SOURCES,
  // modulo:supabase
  ...databaseConnectSources(process.env.NEXT_PUBLIC_SUPABASE_URL),
  // /modulo:supabase
]

/** Origens extras de imagem carregada direto pelo navegador. */
const IMAGE_SOURCES: readonly string[] = [
  ...ANALYTICS_IMAGE_SOURCES,
  // modulo:supabase
  ...databaseImageSources(process.env.NEXT_PUBLIC_SUPABASE_URL),
  // /modulo:supabase
]

/**
 * Gera o nonce e a Content-Security-Policy da requisição e roda os passos do projeto.
 *
 * @remarks
 * O Next lê o nonce do header `Content-Security-Policy` da requisição e o aplica nos scripts dele.
 * Script de terceiros pega o valor no header `x-nonce`. A CSP vai também na resposta, inclusive no
 * redirecionamento. Fora da produção, a resposta leva `X-Robots-Tag: noindex`.
 *
 * @param request - Requisição que o Next entrega.
 * @returns A resposta que segue para a rota, ou o redirecionamento de algum passo.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const policy = buildContentSecurityPolicy({
    nonce,
    isDev: process.env.NODE_ENV === 'development',
    connectSources: CONNECT_SOURCES,
    imageSources: IMAGE_SOURCES,
  })

  // Lê os headers na hora: um passo pode ter mudado os cookies da requisição.
  const forward = (): NextResponse => {
    const headers = new Headers(request.headers)
    headers.set('x-nonce', nonce)
    headers.set('Content-Security-Policy', policy)
    return NextResponse.next({ request: { headers } })
  }

  let response = forward()
  for (const step of STEPS) response = await step(request, response, forward)

  response.headers.set('Content-Security-Policy', policy)
  // Prévia e desenvolvimento ficam fora dos buscadores, inclusive o que não é HTML.
  if (!isSiteIndexable()) response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

/** Todas as rotas, menos arquivo estático e imagem. O Next lê em build: precisa ser constante. */
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)'],
}
