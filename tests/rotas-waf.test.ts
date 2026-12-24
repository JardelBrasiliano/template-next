// @vitest-environment node
import { existsSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  BLOCKED_EXTENSIONS,
  isBlockedByWaf,
  rateLimitExpression,
  wafExpression,
} from '../scripts/waf.mjs'

const RAIZ = process.cwd()

// Arquivos de metadata do Next viram estas rotas (robots.ts vira /robots.txt, e assim por diante).
const METADATA_ROUTES: Record<string, string> = {
  robots: 'robots.txt',
  sitemap: 'sitemap.xml',
  manifest: 'manifest.webmanifest',
  icon: 'icon',
  'apple-icon': 'apple-icon',
  'opengraph-image': 'opengraph-image',
  'twitter-image': 'twitter-image',
}

function listFiles(folder: string): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile())
    .map((item) => relative(folder, join(item.parentPath, item.name)).split(sep).join('/'))
}

/** Caminho público de cada rota de src/app: grupo `(x)` e pasta `_x` somem, `[id]` vira `exemplo`. */
function appRoutes(): string[] {
  const app = join(RAIZ, 'src/app')
  return listFiles(app).flatMap((file) => {
    const parts = file.split('/')
    const name = (parts.pop() ?? '').replace(/\.[^.]+$/, '')
    if (parts.some((part) => part.startsWith('_'))) return []
    const segments = parts
      .filter((part) => !/^\(.+\)$/.test(part) && !part.startsWith('@'))
      .map((part) => (/^\[.+\]$/.test(part) ? 'exemplo' : part))
    const base = `/${segments.join('/')}`.replace(/\/$/, '') || '/'

    if (name === 'page' || name === 'route') return [base]
    const metadata = METADATA_ROUTES[name]
    return metadata ? [`${base === '/' ? '' : base}/${metadata}`] : []
  })
}

describe('regra de WAF por caminho', () => {
  it('bloqueia o que os varredores pedem, sem importar maiúsculas', () => {
    for (const path of [
      '/wp-login.php',
      '/wp-admin/',
      '/.env',
      '/.git/config',
      '/config/database.yml',
      '/backup.sql',
      '/server.key',
      '/composer.json',
      '/admin/index.PHP',
    ]) {
      expect(isBlockedByWaf(path), path).toBe(true)
    }
  })

  it('deixa passar o build do Next e o .well-known', () => {
    for (const path of [
      '/',
      '/_next/static/chunks/app.json',
      '/_next/data/build/page.json',
      '/.well-known/security.txt',
      '/robots.txt',
      '/sitemap.xml',
    ]) {
      expect(isBlockedByWaf(path), path).toBe(false)
    }
  })

  it('nenhuma rota do app cai na regra', () => {
    const routes = appRoutes()

    expect(routes).toContain('/')
    expect(routes.filter((route) => isBlockedByWaf(route))).toEqual([])
  })

  it('nenhum arquivo de public/ cai na regra', () => {
    const files = listFiles(join(RAIZ, 'public')).map((file) => `/${file}`)

    expect(files).toContain('/.well-known/security.txt')
    expect(files.filter((file) => isBlockedByWaf(file))).toEqual([])
  })

  it('a expressão da Cloudflare cobre cada extensão e não usa regex', () => {
    const expression = wafExpression()

    for (const extension of BLOCKED_EXTENSIONS) expect(expression).toContain(`"${extension}"`)
    expect(expression).toContain('not starts_with(lower(http.request.uri.path), "/.well-known/")')
    expect(expression).not.toMatch(/\bmatches\b/)
    expect(rateLimitExpression()).toContain('"/_next/"')
  })
})
