// Leitura comum das specs, usada pelos scripts de implementar, plano, ajustes e retomar.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'

const PLANO_VAZIO = /^### Tarefa 1: nome$/m

/** Onde fica a spec entregue: fora da fila, mas achada pelo número. */
export const CONCLUIDAS = 'doc/specs/concluidas'

/** As specs em aberto e as concluídas, com a pasta de cada uma. */
export function listarSpecs() {
  return ['doc/specs', CONCLUIDAS].flatMap((base) =>
    existsSync(base)
      ? readdirSync(base)
          .filter((nome) => /^\d{3}-/.test(nome) && existsSync(`${base}/${nome}/spec.md`))
          .map((nome) => ({ nome, numero: nome.slice(0, 3), pasta: `${base}/${nome}` }))
      : [],
  )
}

/** Saída do git, ou texto vazio quando ele falha. */
export function git(...args) {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024,
    })
  } catch {
    return ''
  }
}

/** O número da próxima spec. Conta também a técnica, que saiu ao concluir e só está no histórico. */
export function proximoNumero() {
  // --full-history: sem ele, o git pula a branch em que o arquivo nasceu e foi apagado.
  const log = ['log', '--full-history', '--diff-filter=A', '--format=', '--name-only']
  const antigas = git(...log, '--', 'doc/specs').matchAll(
    /^doc\/specs\/(?:concluidas\/)?(\d{3})-/gm,
  )
  const numeros = [...listarSpecs().map(({ numero }) => numero), ...[...antigas].map(([, n]) => n)]
  return String(Math.max(0, ...numeros.map(Number)) + 1).padStart(3, '0')
}

export function acharSpec(numero) {
  const achada = listarSpecs().find((item) => item.numero === numero)
  if (!achada) return null
  const { pasta } = achada
  const spec = `${pasta}/spec.md`
  const plano = `${pasta}/plano.md`
  const status = /^status:\s*(.+)$/m.exec(readFileSync(spec, 'utf8'))?.[1].trim() ?? '?'
  const temPlano = existsSync(plano) && !PLANO_VAZIO.test(readFileSync(plano, 'utf8'))
  return { numero, pasta, spec, plano, status, temPlano }
}

/** Números das specs na ordem da tabela de mvp.md (`| 1 | 001-nome | ...`). */
export function ordemDoMvp() {
  const arquivo = 'doc/produto/mvp.md'
  if (!existsSync(arquivo)) return []
  return [...readFileSync(arquivo, 'utf8').matchAll(/^\|\s*\d+\s*\|\s*`?(\d{3})-/gm)].map(
    ([, numero]) => numero,
  )
}

/** Todas as specs do MVP estão concluídas, e o mvp.md ainda está aqui. */
export function mvpEntregue() {
  const ordem = ordemDoMvp()
  return ordem.length > 0 && ordem.every((numero) => acharSpec(numero)?.status === 'concluída')
}

/**
 * Spec de tela só é aprovada com o design ligado a ela, ou com o dono ciente de que não há.
 * Devolve o que falta, ou null.
 */
export function faltaNasTelas(textoSpec) {
  const secao = textoSpec.split(/^## Telas de referência\s*$/m)[1]?.split(/^## /m)[0]
  if (secao === undefined) return 'não tem a seção "Telas de referência"'
  if (secao.includes('[PREENCHER')) return 'está com "Telas de referência" por preencher'
  if (/\[SEM DESIGN\]|^Nenhuma tela\b/m.test(secao)) return null
  const imagens = secao.match(/[\w./-]+\.(?:png|jpe?g|webp)/g) ?? []
  if (imagens.length === 0)
    return 'não liga nenhuma imagem do design. Sem design, escreva [SEM DESIGN]; sem tela, "Nenhuma tela"'
  const pasta = 'doc/produto/design'
  const guardadas = new Set(
    existsSync(pasta)
      ? readdirSync(pasta, { recursive: true, encoding: 'utf8' }).map((nome) => basename(nome))
      : [],
  )
  const perdida = imagens.find((imagem) => !guardadas.has(basename(imagem)))
  return perdida ? `cita ${perdida}, que não está em ${pasta}/` : null
}

/** A spec sem o frontmatter e sem o Histórico: o que o agente precisa para executar. */
export function corpoDaSpec(texto) {
  return texto
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/\n## Histórico[\s\S]*$/, '')
    .trim()
}

/** Texto das regras RNxx citadas, tirado de produto.md. */
export function regrasCitadas(texto) {
  const arquivo = 'doc/produto/produto.md'
  if (!existsSync(arquivo)) return []
  const citadas = new Set(texto.match(/\bRN\d{2}\b/g) ?? [])
  return readFileSync(arquivo, 'utf8')
    .split(/\n(?=- |#|\n)/)
    .map((trecho) => trecho.trim())
    .filter((trecho) => citadas.has(/^- \**(RN\d{2})\b/.exec(trecho)?.[1] ?? ''))
}
