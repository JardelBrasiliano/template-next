// Mantém o PROGRESS.md dentro do limite: move as entregas mais antigas de "Últimas entregas" para
// doc/historico/AAAA-MM.md. Cada entrega é uma linha `- AAAA-MM-DD: ...`, a mais nova em cima.
//   node scripts/rotacionar-progresso.mjs [--stage]   --stage faz git add do que mudou (pre-commit)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const raiz = process.cwd()
const progresso = join(raiz, 'PROGRESS.md')
const limite = JSON.parse(readFileSync(join(raiz, '.claude/travas/travas.json'), 'utf8')).orcamento
  .progressoLinhas
const ENTREGA = /^- (\d{4}-\d{2})-\d{2}: /

if (!existsSync(progresso)) process.exit(0)
let linhas = readFileSync(progresso, 'utf8').trimEnd().split('\n')
const movidas = []

while (linhas.length > limite) {
  const ultima = linhas.findLastIndex((linha) => ENTREGA.test(linha))
  if (ultima < 0) break
  movidas.unshift(linhas[ultima])
  linhas = linhas.toSpliced(ultima, 1)
}

if (movidas.length > 0) {
  mkdirSync(join(raiz, 'doc/historico'), { recursive: true })
  const tocados = ['PROGRESS.md']
  for (const mes of new Set(movidas.map((linha) => ENTREGA.exec(linha)?.[1]))) {
    const rel = `doc/historico/${mes}.md`
    const destino = join(raiz, rel)
    const anterior = existsSync(destino) ? readFileSync(destino, 'utf8').trimEnd() : `# ${mes}\n`
    const novas = movidas.filter((linha) => linha.startsWith(`- ${mes}`))
    writeFileSync(destino, `${anterior}\n${novas.join('\n')}\n`)
    tocados.push(rel)
  }
  writeFileSync(progresso, `${linhas.join('\n')}\n`)
  if (process.argv.includes('--stage')) execFileSync('git', ['add', ...tocados], { cwd: raiz })
  console.log(`PROGRESS.md: ${movidas.length} entrega(s) movida(s) para doc/historico/.`)
}
