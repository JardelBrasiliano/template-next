// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { proxy, requiresSession } from './proxy'

describe('requiresSession', () => {
  it('protege o prefixo e o que está abaixo dele, e nada mais', () => {
    expect(requiresSession('/painel', ['/painel'])).toBe(true)
    expect(requiresSession('/painel/itens', ['/painel'])).toBe(true)
    expect(requiresSession('/painel-publico', ['/painel'])).toBe(false)
    expect(requiresSession('/', ['/painel'])).toBe(false)
  })
})

describe('proxy', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('deixa passar quando o projeto ainda não tem .env nem rota protegida', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')

    const response = await proxy(new NextRequest('http://localhost:3000/'))

    expect(response.status).toBe(200)
    expect(response.headers.get('location')).toBeNull()
  })
})
