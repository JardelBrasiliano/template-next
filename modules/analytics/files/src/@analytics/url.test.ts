import { describe, expect, it } from 'vitest'

import { cleanPath, keepCampaign } from './url'

describe('cleanPath', () => {
  it('troca o valor do parâmetro pelo nome, também em rota com vários', () => {
    expect(cleanPath('/pedidos/8f3a', { id: '8f3a' })).toBe('/pedidos/[id]')
    expect(cleanPath('/a/1/b/2', { conta: '1', id: '2' })).toBe('/a/[conta]/b/[id]')
    expect(cleanPath('/pasta/x/y', { caminho: ['x', 'y'] })).toBe('/pasta/[caminho]/[caminho]')
  })

  it('mantém o slug, que é conteúdo público, e a rota sem parâmetro', () => {
    expect(cleanPath('/blog/como-comecar', { slug: 'como-comecar' })).toBe('/blog/como-comecar')
    expect(cleanPath('/', {})).toBe('/')
  })
})

describe('keepCampaign', () => {
  it('guarda só as utm_*', () => {
    expect(keepCampaign('?utm_source=insta&busca=maria&code=abc')).toBe('?utm_source=insta')
    expect(keepCampaign('?email=maria%40exemplo.com')).toBe('')
    expect(keepCampaign('')).toBe('')
  })
})
