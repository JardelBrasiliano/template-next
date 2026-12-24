import { afterEach, describe, expect, it, vi } from 'vitest'

import { buildRobots, buildRootMetadata, buildSiteJsonLd, buildSitemap } from './seo'

const production = (): void => {
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://exemplo.com.br')
  vi.stubEnv('NEXT_PUBLIC_SITE_INDEXABLE', 'true')
}

describe('seo', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  describe('fora da produção', () => {
    it('o robots bloqueia tudo e o sitemap sai vazio', () => {
      vi.stubEnv('NEXT_PUBLIC_SITE_INDEXABLE', '')

      expect(buildRobots()).toEqual({ rules: { userAgent: '*', disallow: '/' } })
      expect(buildSitemap()).toEqual([])
    })

    it('a metadata pede noindex e usa localhost como base', () => {
      vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
      vi.stubEnv('NEXT_PUBLIC_SITE_INDEXABLE', 'false')

      const metadata = buildRootMetadata()

      expect(metadata.robots).toEqual({ index: false, follow: false })
      expect(String(metadata.metadataBase)).toBe('http://localhost:3000/')
    })
  })

  describe('na produção', () => {
    it('o robots libera o site, bloqueia /api/ e aponta o sitemap', () => {
      production()

      expect(buildRobots()).toEqual({
        rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
        sitemap: 'https://exemplo.com.br/sitemap.xml',
      })
    })

    it('o robots tira a área logada sem bloquear rota de nome parecido', () => {
      production()

      expect(buildRobots(['/painel']).rules).toEqual({
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/painel$', '/painel/'],
      })
    })

    it('o sitemap traz as rotas públicas com o endereço completo', () => {
      production()

      expect(buildSitemap()).toEqual([
        { url: 'https://exemplo.com.br/' },
        { url: 'https://exemplo.com.br/privacidade' },
        { url: 'https://exemplo.com.br/termos' },
      ])
    })

    it('a metadata libera a indexação e não fixa canonical no layout', () => {
      production()

      const metadata = buildRootMetadata()

      expect(metadata.robots).toEqual({ index: true, follow: true })
      expect(metadata.alternates).toBeUndefined()
    })

    it('o JSON-LD descreve o site com o endereço de produção', () => {
      production()

      expect(buildSiteJsonLd()).toMatchObject({
        '@graph': [
          { '@type': 'WebSite', url: 'https://exemplo.com.br/' },
          { '@type': 'Organization' },
        ],
      })
    })
  })

  it('indexável sem endereço com https quebra, com a orientação no erro', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_INDEXABLE', 'true')
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://exemplo.com.br')

    expect(() => buildRootMetadata()).toThrow(/NEXT_PUBLIC_SITE_URL com https/)

    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')

    expect(() => buildSitemap()).toThrow(/NEXT_PUBLIC_SITE_URL com https/)
  })

  it('valor de indexação fora de true ou false nomeia a variável', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_INDEXABLE', 'sim')

    expect(() => buildRobots()).toThrow(/NEXT_PUBLIC_SITE_INDEXABLE/)
  })
})
