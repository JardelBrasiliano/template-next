import type { Metadata, MetadataRoute } from 'next'

import { APP_ROUTE_PREFIXES, PUBLIC_ROUTES, SITE } from '@/constants/site'
import { getSiteUrl, isSiteIndexable } from '@/env'

/**
 * Metadata do layout raiz: título, descrição, Open Graph, card do X e indexação.
 *
 * @remarks
 * O canonical fica fora daqui de propósito: herdado do layout, toda página apontaria para o início.
 * Cada `page.tsx` pública declara o dela em `alternates.canonical`.
 *
 * @returns A metadata que o `generateMetadata` do layout raiz devolve.
 * @throws Error quando o site é indexável e `NEXT_PUBLIC_SITE_URL` falta ou não usa `https`.
 */
export function buildRootMetadata(): Metadata {
  const isIndexable = isSiteIndexable()

  return {
    metadataBase: getSiteUrl(),
    applicationName: SITE.name,
    title: { default: SITE.name, template: `%s | ${SITE.name}` },
    description: SITE.description,
    openGraph: { type: 'website', locale: SITE.locale, siteName: SITE.name },
    twitter: { card: 'summary_large_image' },
    robots: { index: isIndexable, follow: isIndexable },
  }
}

/**
 * Conteúdo do `/robots.txt`.
 *
 * @remarks
 * Fora da produção, bloqueia tudo. Na produção, libera o site e bloqueia `/api/` e a área logada. O
 * `$` fecha o prefixo, para `/painel` não bloquear `/painel-publico`.
 *
 * @param appPrefixes - Começos das rotas da área logada. Padrão: `APP_ROUTE_PREFIXES`.
 * @returns As regras e o endereço do sitemap.
 */
export function buildRobots(
  appPrefixes: readonly string[] = APP_ROUTE_PREFIXES,
): MetadataRoute.Robots {
  if (!isSiteIndexable()) return { rules: { userAgent: '*', disallow: '/' } }

  const disallow = ['/api/', ...appPrefixes.flatMap((prefix) => [`${prefix}$`, `${prefix}/`])]
  return {
    rules: { userAgent: '*', allow: '/', disallow },
    sitemap: new URL('/sitemap.xml', getSiteUrl()).href,
  }
}

/**
 * Conteúdo do `/sitemap.xml`: as rotas de `PUBLIC_ROUTES` com o endereço completo.
 *
 * @remarks
 * Sem `lastModified`: data inventada faz o buscador desconfiar do sitemap. Fora da produção, sai vazio.
 *
 * @returns Uma entrada por rota pública.
 */
export function buildSitemap(): MetadataRoute.Sitemap {
  if (!isSiteIndexable()) return []
  const base = getSiteUrl()
  return PUBLIC_ROUTES.map((path) => ({ url: new URL(path, base).href }))
}

/**
 * Dados estruturados do site (`WebSite` e `Organization`) para o Google montar o resultado de busca.
 *
 * @returns O grafo JSON-LD, pronto para o componente `JsonLd`.
 */
export function buildSiteJsonLd(): Record<string, unknown> {
  const url = getSiteUrl().href

  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', name: SITE.name, url, inLanguage: 'pt-BR' },
      {
        '@type': 'Organization',
        name: SITE.name,
        url,
        ...(SITE.socialProfiles.length > 0 ? { sameAs: SITE.socialProfiles } : {}),
      },
    ],
  }
}
