// Instala um pacote já aprovado pelo dono. Sem --aprovado, não faz nada.
//   node .claude/skills/dependencia/scripts/adicionar.mjs <pacote[@versão]> [--dev] --aprovado
import { spawnSync } from 'node:child_process'

const argumentos = process.argv.slice(2)
const pacotes = argumentos.filter((item) => !item.startsWith('--'))
const valido = /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*(@[\w.^~-]+)?$/

if (pacotes.length !== 1 || !valido.test(pacotes[0])) {
  console.error('Uso: adicionar.mjs <pacote[@versão]> [--dev] --aprovado (um pacote por vez)')
  process.exit(1)
}
if (!argumentos.includes('--aprovado')) {
  console.error(
    `Falta a aprovação do dono para ${pacotes[0]}. Pergunte antes e repita com --aprovado.`,
  )
  process.exit(1)
}

const opcoes = argumentos.includes('--dev') ? ['--save-dev'] : []
const { status } = spawnSync('pnpm', ['add', ...opcoes, pacotes[0]], { stdio: 'inherit' })
process.exit(status ?? 1)
