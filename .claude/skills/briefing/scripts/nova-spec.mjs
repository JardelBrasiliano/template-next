// Cria doc/specs/NNN-nome/spec.md a partir de doc/specs/_modelo/. O número e o nome contam também as
// specs de doc/specs/concluidas/. O plano.md nasce no /plano.
//   node .claude/skills/briefing/scripts/nova-spec.mjs <nome-curto> "<Título>"
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { listarSpecs, proximoNumero } from '../../implementar/scripts/specs.mjs'

const [nome, titulo] = process.argv.slice(2)
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(nome ?? '') || !titulo) {
  console.error('Uso: nova-spec.mjs <nome-curto-com-hifen> "<Título>"')
  process.exit(1)
}

if (listarSpecs().some(({ nome: pasta }) => pasta.slice(4) === nome)) {
  console.error(`Já existe uma spec com o nome ${nome}.`)
  process.exit(1)
}

const numero = proximoNumero()
const destino = `doc/specs/${numero}-${nome}`
const hoje = new Date().toISOString().slice(0, 10)
mkdirSync(destino, { recursive: true })

const texto = readFileSync('doc/specs/_modelo/spec.md', 'utf8')
  .replaceAll('NNN', numero)
  .replace('nome: nome-curto', `nome: ${nome}`)
  .replace(/Título$/m, () => titulo)
  .replace('- AAAA-MM-DD: criada.', `- ${hoje}: criada.`)
writeFileSync(`${destino}/spec.md`, texto)
console.log(`${destino}/spec.md`)
