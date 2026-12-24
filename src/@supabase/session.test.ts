// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { databaseConnectSources, databaseImageSources, requiresSession } from './session'

describe('requiresSession', () => {
  it('protege o prefixo e o que está abaixo dele, e nada mais', () => {
    expect(requiresSession('/painel', ['/painel'])).toBe(true)
    expect(requiresSession('/painel/itens', ['/painel'])).toBe(true)
    expect(requiresSession('/painel-publico', ['/painel'])).toBe(false)
    expect(requiresSession('/', ['/painel'])).toBe(false)
  })
})

describe('databaseConnectSources', () => {
  it('devolve a API e o realtime do projeto', () => {
    expect(databaseConnectSources('https://abc.supabase.co/rest/v1')).toEqual([
      'https://abc.supabase.co',
      'wss://abc.supabase.co',
    ])
  })

  it('usa ws no banco local, que é http', () => {
    expect(databaseConnectSources('http://127.0.0.1:54321')).toEqual([
      'http://127.0.0.1:54321',
      'ws://127.0.0.1:54321',
    ])
  })

  it('para imagem, só a origem https, sem o WebSocket', () => {
    expect(databaseImageSources('https://abc.supabase.co')).toEqual(['https://abc.supabase.co'])
    expect(databaseImageSources(undefined)).toEqual([])
  })

  it('não gera origem sem URL ou com URL inválida', () => {
    expect(databaseConnectSources(undefined)).toEqual([])
    expect(databaseConnectSources('')).toEqual([])
    expect(databaseConnectSources('não é url')).toEqual([])
  })
})
