// Roda todos os check-*.mjs desta pasta. Sem argumento, confere o stage (pre-commit); com
// `--range base...head`, o PR inteiro (CI).
import { readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { abrirComparacao, formatar, lerIntervalo, lerTravas } from './nucleo.mjs'

const raiz = process.cwd()
const comparacao = abrirComparacao(raiz, lerIntervalo())
const travas = lerTravas(raiz)
const checks = readdirSync(dirname(fileURLToPath(import.meta.url))).filter((nome) =>
  /^check-.*\.mjs$/.test(nome),
)
let total = 0

for (const nome of checks) {
  const { conferir } = await import(`./${nome}`)
  for (const bloqueio of conferir(comparacao, travas)) {
    total += 1
    console.error(`[${nome.slice(0, -4)}] ${formatar(bloqueio)}\n`)
  }
}

if (total > 0) process.exit(1)
console.log(`Travas: ${checks.length} conferidas, nenhum bloqueio.`)
