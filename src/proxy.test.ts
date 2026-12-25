// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { proxy } from './proxy'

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

  it('manda a CSP com um nonce novo a cada requisição', async () => {
    const nonceOf = async (): Promise<string | undefined> => {
      const response = await proxy(new NextRequest('http://localhost:3000/'))
      const policy = response.headers.get('Content-Security-Policy') ?? ''
      return /'nonce-([^']+)'/.exec(policy)?.[1]
    }

    const first = await nonceOf()
    const second = await nonceOf()

    expect(first).toBeTruthy()
    expect(second).toBeTruthy()
    expect(first).not.toBe(second)
  })
})
