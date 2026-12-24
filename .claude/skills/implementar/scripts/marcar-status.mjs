// Muda o status no cabeçalho de uma ou mais specs. É o único caminho para isso.
//   node .claude/skills/implementar/scripts/marcar-status.mjs 001 [002 ...] aprovada|concluída
//   node .claude/skills/implementar/scripts/marcar-status.mjs 001 rascunho --motivo="o que faltou"
// A concluída vai para doc/specs/concluidas/, e a reaberta volta para doc/specs/.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'

import { acharSpec, CONCLUIDAS, faltaNasTelas } from './specs.mjs'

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

// Confere todas antes de gravar a primeira.
const specs = numeros.map((numero) => acharSpec(numero) ?? sair(`A spec ${numero} não existe.`))
for (const { numero, spec, status } of specs) {
  if (!PERMITIDO[novo].includes(status))
    sair(`A spec ${numero} está ${status} e não pode ir para ${novo}.`)
  const falta = novo === 'aprovada' ? faltaNasTelas(readFileSync(spec, 'utf8')) : null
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

for (const { numero, pasta, spec } of specs) {
  let texto = readFileSync(spec, 'utf8').replace(/^status:.*$/m, `status: ${novo}`)
  if (motivo) {
    const linha = `- ${new Date().toISOString().slice(0, 10)}: reaberta. ${motivo}`
    texto = /^## Histórico\s*$/m.test(texto)
      ? `${texto.trimEnd()}\n${linha}\n`
      : `${texto.trimEnd()}\n\n## Histórico\n\n${linha}\n`
  }
  writeFileSync(spec, texto)
  const destino = mover(pasta, novo)
  console.log(`${numero}: ${novo}${destino === pasta ? '' : ` (${destino})`}`)
}
