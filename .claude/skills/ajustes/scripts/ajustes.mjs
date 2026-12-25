// Rodadas de ajuste de uma spec pronta, em doc/specs/NNN-nome/ajustes.md.
//   node .claude/skills/ajustes/scripts/ajustes.mjs NNN              situação (JSON)
//   node .claude/skills/ajustes/scripts/ajustes.mjs NNN nova         abre a próxima rodada
//   node .claude/skills/ajustes/scripts/ajustes.mjs NNN pacote R     pacote do implementador
//   node .claude/skills/ajustes/scripts/ajustes.mjs NNN --feita R    marca a rodada como feita
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'

import {
  acharSpec,
  CONCLUIDAS,
  corpoDaSpec,
  regrasCitadas,
} from '../../implementar/scripts/specs.mjs'

const MODELO = 'doc/specs/_modelo/ajustes.md'
const PASTAS = ['src', 'tests']
// modulo:supabase
PASTAS.push('supabase')
// /modulo:supabase
const ITENS_MAX = JSON.parse(readFileSync('.claude/travas/travas.json', 'utf8')).orcamento
  .ajustesItens

const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}
const git = (...args) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return ''
  }
}

const [numero, acao, alvo] = process.argv.slice(2)
if (!/^\d{3}$/.test(numero ?? '')) sair('Uso: ajustes.mjs NNN [nova | pacote R | --feita R]')
const spec =
  acharSpec(numero) ??
  sair(
    `A spec ${numero} não está em doc/specs/. A técnica sai ao concluir: descreva a mudança com /spec.`,
  )
const arquivo = `${dirname(spec.spec)}/ajustes.md`
const texto = existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : ''

/** Cada rodada, com os itens numerados dela. */
function lerRodadas(conteudo) {
  return conteudo
    .split(/^(?=## Rodada \d+)/m)
    .filter((trecho) => trecho.startsWith('## Rodada'))
    .map((trecho) => ({
      n: Number(/^## Rodada (\d+)/.exec(trecho)[1]),
      texto: trecho.trim(),
      itens: trecho.match(/^\d+\. /gm)?.length ?? 0,
      feita: /^- \[x\] Feita/m.test(trecho),
    }))
}

/** O que dá para conferir sem IA. Lista vazia: a rodada está pronta para o agente. */
function problemasDa(rodada) {
  const problemas = []
  if (rodada.itens === 0) problemas.push(`rodada ${rodada.n} sem itens`)
  if (rodada.itens > ITENS_MAX)
    problemas.push(`rodada ${rodada.n} com ${rodada.itens} itens; o limite é ${ITENS_MAX}`)
  if (/\[PREENCHER|\[título curto\]/.test(rodada.texto))
    problemas.push(`rodada ${rodada.n} com item por preencher`)
  for (const [, png] of rodada.texto.matchAll(
    /`(doc\/produto\/design\/[^`]+\.(?:png|jpe?g|webp))`/g,
  ))
    if (!existsSync(png)) problemas.push(`rodada ${rodada.n} cita ${png}, que não existe`)
  return problemas
}

/**
 * Arquivos que a spec mudou, do commit anterior ao plano (ou à spec, sem plano) até ela ser concluída.
 * O plano sai ao concluir, então quem diz onde ele nasceu é o histórico.
 * Para o git, mudar de pasta é criar o arquivo de novo: a origem se procura nas duas pastas, e a entrada
 * em concluidas/ marca o fim.
 */
function arquivosDaSpec() {
  const nome = basename(spec.pasta)
  const criado = (...caminhos) =>
    git('log', '--full-history', '--diff-filter=A', '--format=%H', '--', ...caminhos).split('\n')
  const nasceu = (arquivoDela) =>
    criado(`doc/specs/${nome}/${arquivoDela}`, `${CONCLUIDAS}/${nome}/${arquivoDela}`).pop()
  const primeiro = nasceu('plano.md') || nasceu('spec.md')
  if (!primeiro) return []
  const concluida = spec.pasta.startsWith(CONCLUIDAS) && criado(spec.spec)[0]
  return git('diff', '--name-only', `${primeiro}~1`, concluida || 'HEAD', '--', ...PASTAS)
    .split('\n')
    .filter(Boolean)
}

const rodadas = lerRodadas(texto)
const pedida = () =>
  rodadas.find(({ n }) => n === Number(alvo)) ?? sair(`O ajustes.md não tem a Rodada ${alvo}.`)

if (acao === undefined) {
  const pendente = rodadas.find(({ feita }) => !feita)
  console.log(
    JSON.stringify({
      arquivo,
      rodadas: rodadas.length,
      pendente: pendente?.n ?? null,
      problemas: pendente ? problemasDa(pendente) : [],
    }),
  )
} else if (acao === 'nova') {
  const pendente = rodadas.find(({ feita }) => !feita)
  if (pendente) sair(`A Rodada ${pendente.n} ainda não foi feita. Termine-a antes.`)
  const cabeca =
    texto ||
    readFileSync(MODELO, 'utf8')
      .split(/^## Rodada/m)[0]
      .replace('NNN', numero)
  const n = rodadas.length + 1
  const hoje = new Date().toISOString().slice(0, 10)
  const rodada = `## Rodada ${n}: ${hoje}\n\n- [ ] Feita\n\n1. [PREENCHER: título, o que muda, tela e design]\n`
  writeFileSync(arquivo, `${cabeca.trimEnd()}\n\n${rodada}`)
  console.log(`Rodada ${n} aberta em ${arquivo}. Preencha os itens com Edit.`)
} else if (acao === '--feita') {
  const { texto: trecho } = pedida()
  // Função no replace: texto com R$ viraria padrão especial ($&, $1).
  writeFileSync(
    arquivo,
    texto.replace(trecho, () => trecho.replace('- [ ] Feita', '- [x] Feita')),
  )
  console.log(`Rodada ${alvo} feita.`)
} else if (acao === 'pacote') {
  const rodada = pedida()
  const problemas = problemasDa(rodada)
  if (problemas.length > 0) sair(`Corrija antes: ${problemas.join('; ')}`)
  const corpo = corpoDaSpec(readFileSync(spec.spec, 'utf8'))
  const regras = regrasCitadas(`${corpo}\n${rodada.texto}`)
  const arquivos = arquivosDaSpec()
  console.log(
    [
      `Pacote dos ajustes da spec ${numero}, rodada ${rodada.n}. Faça todos os itens. A spec continua valendo;`,
      'onde o item contradiz a spec, pare e diga. Leia só os arquivos que vai alterar.',
      '===== SPEC =====',
      corpo,
      ...(regras.length > 0 ? ['===== REGRAS CITADAS =====', ...regras] : []),
      '===== ARQUIVOS QUE A SPEC MUDOU =====',
      arquivos.join('\n') || '(nenhum encontrado no git)',
      '===== RODADA =====',
      rodada.texto,
    ].join('\n\n'),
  )
} else {
  sair('Uso: ajustes.mjs NNN [nova | pacote R | --feita R]')
}
