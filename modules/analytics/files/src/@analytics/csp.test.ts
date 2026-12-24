import { afterEach, describe, expect, it, vi } from 'vitest'

describe('origens da CSP', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('só libera o Google com o ID preenchido e no formato', async () => {
    const sourcesWith = async (id: string): Promise<number> => {
      vi.resetModules()
      vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', id)
      const csp = await import('./csp')
      return csp.ANALYTICS_CONNECT_SOURCES.length + csp.ANALYTICS_IMAGE_SOURCES.length
    }

    expect(await sourcesWith('')).toBe(0)
    expect(await sourcesWith('UA-123')).toBe(0)
    expect(await sourcesWith('G-ABC1234567')).toBe(5)
  })
})
