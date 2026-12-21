// Monta o pacote de contexto de uma tarefa, para o agente não ler o plano inteiro nem procurar arquivos.
//   node .claude/skills/implementar/scripts/bloco.mjs NNN              situação das tarefas (JSON)
//   node .claude/skills/implementar/scripts/bloco.mjs NNN 2 [3]        pacote das tarefas pedidas
//   node .claude/skills/implementar/scripts/bloco.mjs NNN --feita 2    marca as tarefas como feitas
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

import { lerPlano, problemasDoPlano } from './plano.mjs'
import { acharSpec } from './specs.mjs'

const [numero, ...resto] = process.argv.slice(2)
const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}

if (!/^\d{3}$/.test(numero ?? '')) sair('Uso: bloco.mjs NNN [--feita] [tarefa ...]')
const spec = acharSpec(numero) ?? sair(`A spec ${numero} não existe.`)
if (!spec.temPlano) sair(`A spec ${numero} ainda não tem plano. Rode /plano ${numero}.`)

const textoPlano = readFileSync(spec.plano, 'utf8')
const textoSpec = readFileSync(spec.spec, 'utf8')
const plano = lerPlano(textoPlano)
const pedidas = resto.filter((item) => /^\d+$/.test(item)).map(Number)
const escolhidas = pedidas.map(
  (n) => plano.tarefas.find((tarefa) => tarefa.n === n) ?? sair(`O plano não tem a Tarefa ${n}.`),
)

/** Texto das regras RNxx citadas, tirado de produto.md. */
function regrasCitadas(texto) {
  const arquivo = 'doc/produto/produto.md'
  if (!existsSync(arquivo)) return []
  const citadas = new Set(texto.match(/\bRN\d{2}\b/g) ?? [])
  return readFileSync(arquivo, 'utf8')
    .split(/\n(?=- |#|\n)/)
    .map((trecho) => trecho.trim())
    .filter((trecho) => citadas.has(/^- \**(RN\d{2})\b/.exec(trecho)?.[1] ?? ''))
}

if (escolhidas.length === 0) {
  const pendentes = plano.tarefas.filter(({ feita }) => !feita)
  console.log(
    JSON.stringify({
      plano: spec.plano,
      tarefas: plano.tarefas.length,
      pendentes: pendentes.map(({ n, titulo }) => `${n}. ${titulo}`),
      caracteres: textoPlano.length,
      problemas: problemasDoPlano(textoPlano, textoSpec),
    }),
  )
} else if (resto.includes('--feita')) {
  let novo = textoPlano
  for (const { texto } of escolhidas) novo = novo.replace(texto, texto.replaceAll('[ ]', '[x]'))
  writeFileSync(spec.plano, novo)
  console.log(`Feitas: ${pedidas.join(', ')}`)
} else {
  // Plano antigo já copia a spec inteira: não repete.
  const copiaSpec = plano.comum.includes('## Restrições copiadas da spec')
  const corpoSpec = textoSpec
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/\n## Histórico[\s\S]*$/, '')
    .trim()
  const regras = regrasCitadas(corpoSpec + escolhidas.map(({ texto }) => texto).join('\n'))
  const partes = [
    `Pacote da spec ${numero}, tarefa ${pedidas.join(' e ')}. Além dele, leia só os arquivos em "Ler" e os que você altera.`,
    ...(copiaSpec ? [] : ['===== SPEC =====', corpoSpec]),
    ...(copiaSpec || regras.length === 0 ? [] : ['===== REGRAS CITADAS =====', ...regras]),
    '===== PLANO: O QUE VALE PARA TODAS =====',
    plano.comum.trim(),
    '===== SUA TAREFA =====',
    ...escolhidas.map(({ texto }) => texto.trim()),
  ]
  console.log(partes.join('\n\n'))
}
