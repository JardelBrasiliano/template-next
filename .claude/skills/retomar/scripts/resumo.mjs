// Onde o projeto parou, em 5 linhas: PROGRESS.md, status das specs e git.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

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
