// Diz em que modo o /briefing roda e o que já existe. Saída: um JSON curto.
import { existsSync, readdirSync, readFileSync } from 'node:fs'

import { listarSpecs } from '../../implementar/scripts/specs.mjs'

const listar = (pasta, padrao) =>
  existsSync(pasta)
    ? readdirSync(pasta)
        .filter((nome) => padrao.test(nome))
        .sort()
    : []
const status = (arquivo) =>
  /^status:\s*(.+)$/m.exec(existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : '')?.[1].trim() ??
  '?'

const specs = listarSpecs()
  .sort((a, b) => a.nome.localeCompare(b.nome))
  .map(({ nome, pasta }) => ({ spec: nome, status: status(`${pasta}/spec.md`) }))
const roadmap = listar('doc/produto/roadmap', /^\d{2}-.*\.md$/).map((nome) => ({
  item: nome.slice(0, -3),
  status: status(`doc/produto/roadmap/${nome}`),
}))
const maior = Math.max(0, ...specs.map(({ spec }) => Number(spec.slice(0, 3))))

console.log(
  JSON.stringify({
    modo: existsSync('doc/produto/produto.md') ? 'funcionalidade' : 'inicial',
    proximoNumero: String(maior + 1).padStart(3, '0'),
    specs,
    roadmap,
  }),
)
