// Cria doc/specs/NNN-nome/{spec,plano}.md a partir de doc/specs/_modelo/. O número e o nome contam
// também as specs de doc/specs/concluidas/.
//   node .claude/skills/briefing/scripts/nova-spec.mjs <nome-curto> "<Título>"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { listarSpecs } from '../../implementar/scripts/specs.mjs'

const [nome, titulo] = process.argv.slice(2)
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(nome ?? '') || !titulo) {
  console.error('Uso: nova-spec.mjs <nome-curto-com-hifen> "<Título>"')
  process.exit(1)
}

const pastas = listarSpecs().map(({ nome: pasta }) => pasta)
if (pastas.some((pasta) => pasta.slice(4) === nome)) {
  console.error(`Já existe uma spec com o nome ${nome}.`)
  process.exit(1)
}

const numero = String(
  Math.max(0, ...pastas.map((pasta) => Number(pasta.slice(0, 3)))) + 1,
).padStart(3, '0')
const destino = `doc/specs/${numero}-${nome}`
const hoje = new Date().toISOString().slice(0, 10)
mkdirSync(destino)

for (const arquivo of ['spec.md', 'plano.md']) {
  const texto = readFileSync(`doc/specs/_modelo/${arquivo}`, 'utf8')
    .replaceAll('NNN-nome', `${numero}-${nome}`)
    .replaceAll('NNN', numero)
    .replace('nome: nome-curto', `nome: ${nome}`)
    .replace(/Título$/m, titulo)
    .replace('- AAAA-MM-DD: criada.', `- ${hoje}: criada.`)
  if (!existsSync(`${destino}/${arquivo}`)) writeFileSync(`${destino}/${arquivo}`, texto)
}
console.log(`${destino}/spec.md`)
