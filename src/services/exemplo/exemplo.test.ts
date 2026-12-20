import { beforeEach, describe, expect, it } from 'vitest'

import { getExemploItems } from './exemplo.api'
import { resetExemploSource } from './exemplo.source'

describe('getExemploItems', () => {
  beforeEach(() => {
    resetExemploSource()
  })

  it('devolve os itens no formato de domínio, do mais recente ao mais antigo', async () => {
    const items = await getExemploItems()

    expect(items.length).toBeGreaterThan(0)
    expect(items.map((item) => item.id)).toEqual(['2', '1'])
    expect(items[0]).toEqual({
      id: '2',
      title: 'Segundo item',
      createdAt: '2026-01-06T12:00:00.000Z',
    })
  })

  it('recusa linha fora do formato em vez de repassá-la à tela', async () => {
    resetExemploSource([{ id: '3', title: '', created_at: 'ontem' }])

    await expect(getExemploItems()).rejects.toThrow()
  })

  it('devolve cópia: mexer no resultado não altera a fonte', async () => {
    const [first] = await getExemploItems()
    if (first) first.title = 'alterado'

    const again = await getExemploItems()

    expect(again.some((item) => item.title === 'alterado')).toBe(false)
  })
})
