// Muda o status no cabeçalho de uma ou mais specs. É o único caminho para isso.
//   node .claude/skills/implementar/scripts/marcar-status.mjs 001 [002 ...] aprovada|concluída
//   node .claude/skills/implementar/scripts/marcar-status.mjs 001 rascunho --motivo="o que faltou"
// Ao concluir, o plano.md é apagado e a spec vai para doc/specs/concluidas/; a spec técnica sai inteira.
// Por isso só conclui com as tarefas feitas e a pasta no git, que passa a ser a única cópia.
// Ao reabrir, a spec volta para doc/specs/, e o plano volta do histórico.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'

import { specTecnica } from '../../../../scripts/travas/regras.mjs'
import { lerPlano } from './plano.mjs'
import { acharSpec, CONCLUIDAS, faltaNasTelas, git, ordemDoMvp } from './specs.mjs'

const PERMITIDO = {
  aprovada: ['rascunho'],
  concluída: ['aprovada'],
  rascunho: ['aprovada', 'concluída'],
}
const argumentos = process.argv.slice(2)
const motivo = argumentos
  .find((item) => item.startsWith('--motivo='))
  ?.slice('--motivo='.length)
  .trim()
const numeros = argumentos.filter((item) => /^\d{3}$/.test(item))
const novo = argumentos.find((item) => item.normalize('NFC') in PERMITIDO)?.normalize('NFC')
const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}

if (numeros.length === 0 || !novo)
  sair('Uso: marcar-status.mjs NNN [NNN ...] aprovada|concluída|rascunho [--motivo="..."]')
if (novo === 'rascunho' && !motivo) sair('Reabrir pede --motivo="o que faltou".')

/** O que impede de concluir, ou null. Sem commit, apagar perderia o texto. */
function faltaParaConcluir({ pasta, plano, temPlano }) {
  const abertas = temPlano
    ? lerPlano(readFileSync(plano, 'utf8')).tarefas.filter(({ feita }) => !feita)
    : []
  if (abertas.length > 0)
    return `tem tarefa por fazer: ${abertas.map(({ n }) => n).join(', ')}. Marque com bloco.mjs --feita`
  const soltos = git('status', '--porcelain', '--untracked-files=all', '--', pasta).trim()
  if (soltos || !git('ls-files', '--', pasta).trim())
    return `tem arquivo sem commit em ${pasta}/. Faça o commit antes: o git é a única cópia do que sai`
  return null
}

/** A spec do MVP fica sempre: o /implementar mvp e o mvp:limpar procuram todas. */
const saiInteira = (numero, texto) => specTecnica(texto) && !ordemDoMvp().includes(numero)

/** O plano que saiu ao concluir, do último commit que ainda o tinha, ou null. */
function planoApagado(nome) {
  const caminhos = ['doc/specs', CONCLUIDAS].map((base) => `${base}/${nome}/plano.md`)
  // --full-history: sem ele, o git pula a branch em que o plano nasceu e foi apagado.
  const log = ['log', '-1', '--full-history', '--diff-filter=D', '--format=%H', '--']
  const saida = git(...log, ...caminhos).trim()
  const commits = ['HEAD', ...(saida ? [`${saida}~1`] : [])]
  return (
    commits
      .flatMap((commit) => caminhos.map((caminho) => git('show', `${commit}:${caminho}`)))
      .find(Boolean) ?? null
  )
}

// Confere todas antes de gravar a primeira.
const specs = numeros.map((numero) => acharSpec(numero) ?? sair(`A spec ${numero} não existe.`))
for (const item of specs) {
  const { numero, spec, status } = item
  if (!PERMITIDO[novo].includes(status))
    sair(`A spec ${numero} está ${status} e não pode ir para ${novo}.`)
  let falta = null
  if (novo === 'aprovada') falta = faltaNasTelas(readFileSync(spec, 'utf8'))
  if (novo === 'concluída') falta = faltaParaConcluir(item)
  if (falta) sair(`A spec ${numero} ${falta}.`)
}

// A concluída vai para concluidas/; as outras ficam em doc/specs/. git mv guarda o histórico.
function mover(pasta, status) {
  const destino = `${status === 'concluída' ? CONCLUIDAS : 'doc/specs'}/${basename(pasta)}`
  if (destino === pasta) return pasta
  mkdirSync(dirname(destino), { recursive: true })
  try {
    execFileSync('git', ['mv', pasta, destino], { stdio: 'ignore' })
  } catch {
    renameSync(pasta, destino)
  }
  return destino
}

for (const { numero, pasta, spec, plano, status } of specs) {
  const antes = readFileSync(spec, 'utf8')
  const tecnica = saiInteira(numero, antes)
  if (novo === 'concluída') {
    const sai = tecnica ? pasta : plano
    if (existsSync(sai)) execFileSync('git', ['rm', '-rq', '--', sai])
    if (tecnica) {
      console.log(`${numero}: concluída, e ${pasta}/ saiu do repositório (spec técnica)`)
      continue
    }
  }
  let texto = antes.replace(/^status:.*$/m, `status: ${novo}`)
  if (motivo) {
    const linha = `- ${new Date().toISOString().slice(0, 10)}: reaberta. ${motivo}`
    texto = /^## Histórico\s*$/m.test(texto)
      ? `${texto.trimEnd()}\n${linha}\n`
      : `${texto.trimEnd()}\n\n## Histórico\n\n${linha}\n`
  }
  writeFileSync(spec, texto)
  const destino = mover(pasta, novo)
  const notas = destino === pasta ? [] : [destino]
  if (novo === 'aprovada' && tecnica) notas.push('técnica: sai do repositório ao concluir')
  if (novo === 'rascunho' && status === 'concluída' && !existsSync(`${destino}/plano.md`)) {
    const voltou = planoApagado(basename(pasta))
    if (voltou) writeFileSync(`${destino}/plano.md`, voltou)
    notas.push(voltou ? 'o plano voltou do git' : `sem o plano antigo: rode /plano ${numero}`)
  }
  console.log(`${numero}: ${novo}${notas.length > 0 ? ` (${notas.join('; ')})` : ''}`)
}
