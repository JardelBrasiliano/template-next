// Leitura comum das specs, usada por proxima-spec.mjs e marcar-status.mjs.
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const PLANO_VAZIO = '### Tarefa 1: nome'

export function acharSpec(numero) {
  const pasta = readdirSync('doc/specs').find((nome) => nome.startsWith(`${numero}-`))
  if (!pasta) return null
  const spec = `doc/specs/${pasta}/spec.md`
  const plano = `doc/specs/${pasta}/plano.md`
  const status = /^status:\s*(.+)$/m.exec(readFileSync(spec, 'utf8'))?.[1].trim() ?? '?'
  const temPlano = existsSync(plano) && !readFileSync(plano, 'utf8').includes(PLANO_VAZIO)
  return { numero, spec, plano, status, temPlano }
}

/** Números das specs na ordem da tabela de mvp.md (`| 1 | 001-nome | ...`). */
export function ordemDoMvp() {
  const arquivo = 'doc/produto/mvp.md'
  if (!existsSync(arquivo)) return []
  return [...readFileSync(arquivo, 'utf8').matchAll(/^\|\s*\d+\s*\|\s*`?(\d{3})-/gm)].map(
    ([, numero]) => numero,
  )
}
