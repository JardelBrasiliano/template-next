// Cria a próxima ADR a partir do modelo e, se ela substitui outra, marca a antiga.
//   node .claude/skills/adr/scripts/nova-adr.mjs "<Título no presente>" [--substitui=NNNN]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

import { ehTemplate } from '../../../../scripts/travas/regras.mjs'

const PASTA = 'doc/tecnico/adr'
const argumentos = process.argv.slice(2)
const titulo = argumentos.find((item) => !item.startsWith('--'))
const antiga = argumentos
  .find((item) => item.startsWith('--substitui='))
  ?.slice('--substitui='.length)
const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}
if (!titulo) sair('Uso: nova-adr.mjs "<Título>" [--substitui=NNNN]')
if (existsSync('.projeto.json') && ehTemplate(readFileSync('.projeto.json', 'utf8')))
  sair('No template não há ADR: registre a decisão em "Não lançado", no doc/template/CHANGELOG.md.')

const arquivos = readdirSync(PASTA).filter((nome) => /^\d{4}-.*\.md$/.test(nome))
const numero = String(
  Math.max(...arquivos.map((nome) => Number(nome.slice(0, 4))), 0) + 1,
).padStart(4, '0')
const slug = titulo
  .normalize('NFD')
  .replace(/\p{M}/gu, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')
  .slice(0, 60)
const destino = `${PASTA}/${numero}-${slug}.md`

if (antiga) {
  const arquivo =
    arquivos.find((nome) => nome.startsWith(`${antiga}-`)) ?? sair(`A ADR ${antiga} não existe.`)
  const texto = readFileSync(`${PASTA}/${arquivo}`, 'utf8')
  writeFileSync(
    `${PASTA}/${arquivo}`,
    texto.replace(/^- Status:.*$/m, `- Status: Substituída por ${numero}`),
  )
}

const modelo = readFileSync(`${PASTA}/0000-modelo.md`, 'utf8')
writeFileSync(
  destino,
  modelo
    .replace(/^# .*$/m, `# ${numero}. ${titulo}`)
    .replace('AAAA-MM-DD', new Date().toISOString().slice(0, 10)),
)
console.log(destino)
