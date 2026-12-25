import * as v from 'valibot'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { isSecretPublicName } from '../scripts/travas/segredos.mjs'
import { clientEnvSchema, getClientEnv, parseEnv, siteEnvSchema } from './env'

describe('clientEnvSchema', () => {
  it('só tem variável NEXT_PUBLIC_ e nenhuma com nome de segredo', () => {
    const names = [...Object.keys(clientEnvSchema.entries), ...Object.keys(siteEnvSchema.entries)]

    expect(names.every((name) => name.startsWith('NEXT_PUBLIC_'))).toBe(true)
    expect(names.filter(isSecretPublicName)).toEqual([])
  })

  it('a regra de segredo pega nome perigoso e libera a chave publishable', () => {
    expect(isSecretPublicName('NEXT_PUBLIC_SERVICE_ROLE_KEY')).toBe(true)
    expect(isSecretPublicName('NEXT_PUBLIC_API_TOKEN')).toBe(true)
    expect(isSecretPublicName('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY')).toBe(false)
  })
})

describe('parseEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('nomeia a variável ausente no erro', () => {
    const schema = v.object({ NEXT_PUBLIC_EXEMPLO: v.string() })

    expect(() => parseEnv(schema, {})).toThrow(/NEXT_PUBLIC_EXEMPLO/)
  })

  it('getClientEnv devolve os valores quando estão preenchidos', () => {
    // modulo:supabase
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://127.0.0.1:54321')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_teste')
    // /modulo:supabase

    expect(() => getClientEnv()).not.toThrow()
  })
})
