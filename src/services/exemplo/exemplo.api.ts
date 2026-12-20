import * as v from 'valibot'

import { readExemploRows } from './exemplo.source'
import type { ExemploItem } from './exemplo.types'
import { ExemploListSchema } from './exemplo.types'

/**
 * Busca os itens de exemplo, do mais recente para o mais antigo.
 *
 * @remarks
 * A ordenação acontece aqui, não na tela. A resposta passa por `v.parse`: linha fora do formato
 * lança antes de chegar à tela.
 *
 * @returns Os itens já no formato de domínio.
 * @throws ValiError quando a fonte devolve uma linha fora do formato.
 *
 * @example
 * const items = await getExemploItems()
 */
export async function getExemploItems(): Promise<ExemploItem[]> {
  const rows = await readExemploRows()
  const items = rows
    .map((row) => ({ id: row.id, title: row.title, createdAt: row.created_at }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return v.parse(ExemploListSchema, items)
}
