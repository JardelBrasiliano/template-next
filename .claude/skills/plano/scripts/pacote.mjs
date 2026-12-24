// Pacote do planejador: o que ele leria arquivo por arquivo, num comando só.
//   node .claude/skills/plano/scripts/pacote.mjs NNN
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'

import { acharSpec, corpoDaSpec, regrasCitadas } from '../../implementar/scripts/specs.mjs'

const ARVORE_MAX = 8000
const PASTAS = ['src', 'tests']
// modulo:supabase
PASTAS.push('supabase')
// /modulo:supabase
// Arquivo que toda pasta tem não diz nada ao planejador; o teste vem junto do código.
const OBVIO = /^(index\.tsx?|styles\.ts|recipe\.ts|\.gitkeep)$|\.test\.tsx?$/

const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}
const ler = (arquivo) => (existsSync(arquivo) ? readFileSync(arquivo, 'utf8').trim() : null)

const numero = process.argv[2]
if (!/^\d{3}$/.test(numero ?? '')) sair('Uso: pacote.mjs NNN')
const spec = acharSpec(numero) ?? sair(`A spec ${numero} não existe.`)

/** Uma linha por pasta, com os arquivos que não são óbvios. Grande demais: só as pastas. */
function arvore() {
  let arquivos = []
  try {
    arquivos = execFileSync('git', ['ls-files', ...PASTAS], { encoding: 'utf8' })
      .split('\n')
      .filter((arquivo) => arquivo && !arquivo.includes('styled-system/'))
  } catch {
    return '(sem git)'
  }
  const porPasta = new Map()
  for (const arquivo of arquivos) {
    const pasta = dirname(arquivo)
    const nomes = porPasta.get(pasta) ?? []
    if (!OBVIO.test(basename(arquivo))) nomes.push(basename(arquivo))
    porPasta.set(pasta, nomes)
  }
  const linhas = [...porPasta].map(([pasta, nomes]) =>
    nomes.length > 0 ? `${pasta}/: ${nomes.join(', ')}` : `${pasta}/`,
  )
  const completa = linhas.join('\n')
  if (completa.length <= ARVORE_MAX) return completa
  return [...porPasta.keys()].map((pasta) => `${pasta}/`).join('\n')
}

const corpo = corpoDaSpec(readFileSync(spec.spec, 'utf8'))
const regras = regrasCitadas(corpo)
const docs = existsSync('doc/tecnico')
  ? readdirSync('doc/tecnico').filter((nome) => nome.endsWith('.md'))
  : []
const telas = ler('doc/produto/design/telas.md')

const partes = [
  `Pacote do plano da spec ${numero}. Grave em ${spec.plano}. Não releia o que está aqui.`,
  '===== SPEC =====',
  corpo,
  ...(regras.length > 0 ? ['===== REGRAS CITADAS =====', ...regras] : []),
  ...(telas ? ['===== doc/produto/design/telas.md =====', telas] : []),
  '===== FORMATO: doc/specs/_modelo/plano.md =====',
  ler('doc/specs/_modelo/plano.md') ?? '(sem modelo)',
  '===== TAMANHO DAS TAREFAS =====',
  ler('.claude/skills/plano/references/granularidade.md') ?? '',
  '===== FALHAS QUE MAIS ESCAPAM =====',
  ler('.claude/skills/plano/references/falhas-comuns.md') ?? '',
  '===== DOCUMENTOS DE doc/tecnico/ (abra até 3, pela tabela do CLAUDE.md) =====',
  docs.join(', '),
  `===== ARQUIVOS (${PASTAS.join(', ')}) =====`,
  arvore(),
]
console.log(partes.join('\n\n'))
