// Fonte de dados em memória, no lugar de uma API. Sem persistência: recarregar volta ao início.
// Só os arquivos deste domínio e os testes importam este arquivo.

/** Linha como a fonte guarda: o formato pode divergir do tipo de domínio, e o service traduz. */
export interface ExemploRow {
  id: string
  title: string
  created_at: string
}

const SEED: readonly ExemploRow[] = [
  { id: '1', title: 'Primeiro item', created_at: '2026-01-05T12:00:00.000Z' },
  { id: '2', title: 'Segundo item', created_at: '2026-01-06T12:00:00.000Z' },
]

let rows: ExemploRow[] = structuredClone([...SEED])

/** Devolve cópia das linhas, como uma resposta de rede faria. */
export async function readExemploRows(): Promise<ExemploRow[]> {
  return structuredClone(rows)
}

/** Volta a fonte ao estado inicial. Uso nos testes, no `beforeEach`. */
export function resetExemploSource(next: readonly ExemploRow[] = SEED): void {
  rows = structuredClone([...next])
}
