// Peças comuns das travas: configuração, skill ativa, git e mensagem de bloqueio.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

import { ehTemplate, PROJETO } from './regras.mjs'

const VALIDADE_DA_SKILL = 2 * 60 * 60 * 1000

/**
 * @typedef {{ oQue: string, porQue: string, faca: string }} Bloqueio
 * @typedef {{ status: string, caminho: string }} Alterado
 */

/**
 * Lê `.claude/travas/travas.json` e acrescenta `template`: verdadeiro enquanto o repositório é o
 * template, antes do /configurar.
 * @param {string} raiz
 */
export function lerTravas(raiz) {
  const travas = JSON.parse(readFileSync(join(raiz, '.claude/travas/travas.json'), 'utf8'))
  const projeto = join(raiz, PROJETO)
  travas.template = existsSync(projeto) && ehTemplate(readFileSync(projeto, 'utf8'))
  return travas
}

/** @param {Bloqueio} bloqueio */
export function formatar({ oQue, porQue, faca }) {
  return `Bloqueado: ${oQue}\nPor quê: ${porQue}\nFaça: ${faca}`
}

/**
 * Nomes das skills ativas e ainda válidas (marcadas por .claude/scripts/skill-ativa.mjs).
 * @param {string} raiz
 * @returns {string[]}
 */
export function skillsAtivas(raiz) {
  try {
    const lista = JSON.parse(readFileSync(join(raiz, '.claude/estado/skill-ativa.json'), 'utf8'))
    return lista
      .filter(
        (/** @type {{ desde: number }} */ item) => Date.now() - item.desde < VALIDADE_DA_SKILL,
      )
      .map((/** @type {{ nome: string }} */ item) => item.nome)
  } catch {
    return []
  }
}

/**
 * Caminho relativo à raiz, com `/`. Devolve null quando está fora do projeto.
 * @param {string} raiz
 * @param {string} caminho
 * @param {string} [pasta]
 */
export function relativo(raiz, caminho, pasta = raiz) {
  const absoluto = isAbsolute(caminho) ? caminho : resolve(pasta, caminho)
  const bases = [raiz]
  if (existsSync(raiz)) bases.push(realpathSync(raiz))
  for (const base of bases) {
    const rel = relative(base, absoluto)
    if (rel === '') return ''
    if (!rel.startsWith('..') && !isAbsolute(rel)) return rel.split(sep).join('/')
  }
  return null
}

/**
 * Roda git e devolve a saída, ou null se falhar.
 * @param {string} raiz
 * @param {string[]} args
 */
export function git(raiz, args) {
  try {
    return execFileSync('git', args, {
      cwd: raiz,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024,
    })
  } catch {
    return null
  }
}

/**
 * Compara o que entra (stage, ou o fim do intervalo) com a base (HEAD, ou o começo do intervalo).
 * @param {string} raiz
 * @param {string | null} intervalo `base...head`
 */
export function abrirComparacao(raiz, intervalo) {
  const [inicio, fim] = intervalo ? intervalo.split('...') : []
  if (intervalo && (!inicio || !fim)) throw new Error('Use --range <base>...<head>')

  const base = intervalo
    ? git(raiz, ['merge-base', String(inicio), String(fim)])?.trim()
    : git(raiz, ['rev-parse', '--verify', 'HEAD'])?.trim()
  if (intervalo && !base) throw new Error(`Intervalo não encontrado: ${intervalo}`)

  const args = intervalo
    ? ['diff', '--name-status', '--no-renames', '-z', String(base), String(fim)]
    : ['diff', '--cached', '--name-status', '--no-renames', '-z']
  const partes = (base ? git(raiz, args) : null)?.split('\0').filter(Boolean) ?? []
  /** @type {Alterado[]} */
  const alterados = []
  for (let i = 0; i + 1 < partes.length; i += 2) {
    alterados.push({ status: String(partes[i]), caminho: String(partes[i + 1]) })
  }

  return {
    raiz,
    intervalo,
    /** Vazio no primeiro commit: sem base, não há o que comparar. */
    alterados,
    /** @param {string} caminho */
    antes: (caminho) => (base ? git(raiz, ['show', `${base}:${caminho}`]) : null),
    /** @param {string} caminho */
    depois: (caminho) => git(raiz, ['show', `${intervalo ? fim : ''}:${caminho}`]),
  }
}

/** @typedef {ReturnType<typeof abrirComparacao>} Comparacao */

/** @param {string[]} [args] */
export function lerIntervalo(args = process.argv.slice(2)) {
  const indice = args.indexOf('--range')
  if (indice < 0) return null
  const valor = args[indice + 1]
  if (!valor) throw new Error('Use --range <base>...<head>')
  return valor
}

/**
 * Faz de um check um comando: imprime os bloqueios e sai com 1.
 * @param {string} url import.meta.url do check
 * @param {(comparacao: Comparacao, travas: any) => Bloqueio[]} conferir
 */
export function executar(url, conferir) {
  if (!process.argv[1] || url !== pathToFileURL(realpathSync(process.argv[1])).href) return
  const raiz = process.cwd()
  const bloqueios = conferir(abrirComparacao(raiz, lerIntervalo()), lerTravas(raiz))
  for (const bloqueio of bloqueios) console.error(`${formatar(bloqueio)}\n`)
  if (bloqueios.length > 0) process.exit(1)
}
