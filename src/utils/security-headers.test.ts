import { describe, expect, it } from 'vitest'

import { buildContentSecurityPolicy, STATIC_SECURITY_HEADERS } from './security-headers'

const directive = (policy: string, name: string): string | undefined =>
  policy.split('; ').find((item) => item.startsWith(`${name} `) || item === name)

describe('buildContentSecurityPolicy', () => {
  it('só libera script com o nonce da requisição', () => {
    const policy = buildContentSecurityPolicy({ nonce: 'abc', isDev: false })

    expect(directive(policy, 'script-src')).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'")
    expect(policy).not.toContain('unsafe-eval')
    expect(directive(policy, 'frame-ancestors')).toBe("frame-ancestors 'none'")
    expect(directive(policy, 'object-src')).toBe("object-src 'none'")
  })

  it('em desenvolvimento libera o eval do React e não força https', () => {
    const policy = buildContentSecurityPolicy({ nonce: 'abc', isDev: true })

    expect(directive(policy, 'script-src')).toContain("'unsafe-eval'")
    expect(directive(policy, 'upgrade-insecure-requests')).toBeUndefined()
  })

  it('em produção força https nos arquivos', () => {
    const policy = buildContentSecurityPolicy({ nonce: 'abc', isDev: false })

    expect(directive(policy, 'upgrade-insecure-requests')).toBe('upgrade-insecure-requests')
  })

  it('acrescenta as origens de conexão depois do próprio site', () => {
    const policy = buildContentSecurityPolicy({
      nonce: 'abc',
      isDev: false,
      connectSources: ['https://api.example.com', 'wss://api.example.com'],
    })

    expect(directive(policy, 'connect-src')).toBe(
      "connect-src 'self' https://api.example.com wss://api.example.com",
    )
  })
})

describe('buildContentSecurityPolicy com imagens de fora', () => {
  it('acrescenta as origens de imagem', () => {
    const policy = buildContentSecurityPolicy({
      nonce: 'abc',
      isDev: false,
      imageSources: ['https://api.example.com'],
    })

    expect(directive(policy, 'img-src')).toBe("img-src 'self' blob: data: https://api.example.com")
  })
})

describe('STATIC_SECURITY_HEADERS', () => {
  it('manda HSTS sem preload, que levaria meses para desfazer', () => {
    const hsts = STATIC_SECURITY_HEADERS.find(({ key }) => key === 'Strict-Transport-Security')

    expect(hsts?.value).toContain('max-age=63072000')
    expect(hsts?.value).not.toContain('preload')
  })
})
