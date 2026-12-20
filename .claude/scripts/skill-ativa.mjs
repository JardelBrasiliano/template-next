// Marca a skill em uso, para as travas saberem o que liberar. Vale por 2 horas.
//   node .claude/scripts/skill-ativa.mjs entra <nome>
//   node .claude/scripts/skill-ativa.mjs sai [nome]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const raiz = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const pasta = join(raiz, '.claude/estado')
const arquivo = join(pasta, 'skill-ativa.json')
const [acao, nome] = process.argv.slice(2)

const ler = () => {
  try {
    return JSON.parse(readFileSync(arquivo, 'utf8'))
  } catch {
    return []
  }
}
const gravar = (lista) => {
  mkdirSync(pasta, { recursive: true })
  writeFileSync(arquivo, JSON.stringify(lista))
}

if (acao === 'entra' && nome && existsSync(join(raiz, '.claude/skills', nome, 'SKILL.md'))) {
  // Lista, e não um nome só: uma skill pode chamar outra (dependencia chama adr).
  gravar([...ler().filter((item) => item.nome !== nome), { nome, desde: Date.now() }])
  console.log(`skill ativa: ${nome}`)
} else if (acao === 'sai') {
  const lista = ler()
  gravar(nome ? lista.filter((item) => item.nome !== nome) : lista.slice(0, -1))
  console.log(`skill encerrada: ${nome ?? 'última'}`)
} else {
  console.error('Uso: skill-ativa.mjs entra <skill existente> | sai [skill]')
  process.exit(1)
}
