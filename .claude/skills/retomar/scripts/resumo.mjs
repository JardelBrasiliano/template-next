// Onde o projeto parou e o comando para continuar: PROGRESS.md, specs, planos e git.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

import { lerPlano } from '../../implementar/scripts/plano.mjs'
import { acharSpec, ordemDoMvp } from '../../implementar/scripts/specs.mjs'

const git = (...args) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return ''
  }
}
const progresso = existsSync('PROGRESS.md') ? readFileSync('PROGRESS.md', 'utf8') : ''
const campo = (nome) =>
  new RegExp(`^- ${nome}:\\s*(.+)$`, 'm').exec(progresso)?.[1] ?? 'não registrado'

const contagem = {}
const specs = existsSync('doc/specs')
  ? readdirSync('doc/specs').filter((nome) => /^\d{3}-/.test(nome))
  : []
for (const nome of specs) {
  const status =
    /^status:\s*(.+)$/m.exec(readFileSync(`doc/specs/${nome}/spec.md`, 'utf8'))?.[1].trim() ?? '?'
  contagem[status] = (contagem[status] ?? 0) + 1
}
const resumo =
  Object.entries(contagem)
    .map(([status, total]) => `${total} ${status}`)
    .join(', ') || 'nenhuma'
const pendentes = git('status', '--porcelain').split('\n').filter(Boolean).length

console.log(`Fase: ${campo('Fase')}. Spec em andamento: ${campo('Spec em andamento')}`)
console.log(`Specs: ${resumo}`)
console.log(
  `Branch: ${git('branch', '--show-current') || 'nenhuma'}, ${pendentes} arquivo(s) sem commit`,
)
console.log(`Bloqueio: ${campo('Bloqueio')}`)
console.log(`Próximo passo: ${campo('Próximo passo')}`)

// Rodada de ajustes aberta vem antes: é o que estava em andamento.
const comAjuste = specs.find((nome) => {
  const arquivo = `doc/specs/${nome}/ajustes.md`
  return existsSync(arquivo) && /^- \[ \] Feita/m.test(readFileSync(arquivo, 'utf8'))
})
if (comAjuste) {
  const numero = comAjuste.slice(0, 3)
  console.log(`Parou em: ajustes da spec ${numero}, rodada aberta`)
  console.log(`Para continuar: /clear e depois /ajustes ${numero}`)
  process.exit(0)
}

// A spec do ponto de parada: a aprovada com tarefa feita, ou a próxima aprovada na ordem do MVP.
const numeros = [...new Set([...ordemDoMvp(), ...specs.map((nome) => nome.slice(0, 3)).sort()])]
const abertas = numeros
  .map((numero) => acharSpec(numero))
  .filter((spec) => spec?.status === 'aprovada')
  .map((spec) => ({
    ...spec,
    tarefas: spec.temPlano ? lerPlano(readFileSync(spec.plano, 'utf8')).tarefas : [],
  }))
const atual = abertas.find(({ tarefas }) => tarefas.some(({ feita }) => feita)) ?? abertas[0]
if (atual) {
  const { numero, tarefas } = atual
  const proxima = tarefas.find(({ feita }) => !feita)
  const feitas = tarefas.filter(({ feita }) => feita).length
  const ponto = !atual.temPlano
    ? 'ainda sem plano'
    : proxima
      ? `${feitas} de ${tarefas.length} tarefas feitas; próxima: ${proxima.n}. ${proxima.titulo}`
      : 'tarefas feitas; falta conferir e revisar'
  console.log(`Parou em: spec ${numero}, ${ponto}`)
  console.log(`Para continuar: /clear e depois /implementar ${numero}`)
}
