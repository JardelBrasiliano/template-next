// Mede os arquivos de contexto contra os limites de travas.json. Tokens = caracteres ÷ 4.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

/** @typedef {{ item: string, atual: number, limite: number }} Medida */

/** @param {string} pasta @returns {string[]} */
function arquivos(pasta) {
  if (!existsSync(pasta)) return []
  return readdirSync(pasta, { withFileTypes: true }).flatMap((item) =>
    item.isDirectory() ? arquivos(join(pasta, item.name)) : [join(pasta, item.name)],
  )
}

const linhas = (/** @type {string} */ texto) => texto.trimEnd().split('\n').length

/** @param {string} texto */
function lerCabecalho(texto) {
  const cabecalho = /^---\n([\s\S]*?)\n---/.exec(texto)?.[1] ?? ''
  const descricao = /^description:\s*(.*(?:\n[ \t]+.*)*)/m.exec(cabecalho)?.[1] ?? ''
  return {
    descricao: descricao
      .replace(/^[>|]-?\s*\n/, '')
      .replace(/\s*\n\s*/g, ' ')
      .replace(/^(['"])(.*)\1$/, '$2')
      .trim(),
    soManual: /^disable-model-invocation:\s*true\s*$/m.test(cabecalho),
  }
}

/**
 * Uma medida por arquivo e o total do contexto fixo.
 * @param {string} raiz
 * @param {any} limites `orcamento` de travas.json
 * @returns {Medida[]}
 */
export function medir(raiz, limites) {
  const ler = (/** @type {string} */ caminho) => readFileSync(caminho, 'utf8')
  const rel = (/** @type {string} */ caminho) => relative(raiz, caminho)
  /** @type {Medida[]} */
  const medidas = []
  let fixo = 0

  const claude = join(raiz, '.claude/CLAUDE.md')
  if (existsSync(claude)) {
    const texto = ler(claude)
    fixo += texto.length
    medidas.push({
      item: '.claude/CLAUDE.md (linhas)',
      atual: linhas(texto),
      limite: limites.claudeMdLinhas,
    })
  }

  for (const caminho of arquivos(join(raiz, '.claude')).filter((nome) => nome.endsWith('.md'))) {
    const nome = rel(caminho)
    const texto = ler(caminho)
    const ehSkill = nome.endsWith('SKILL.md')
    const ehAgente = nome.startsWith('.claude/agents/')
    if (ehSkill || ehAgente) {
      const { descricao, soManual } = lerCabecalho(texto)
      if (!soManual) fixo += descricao.length
      medidas.push({
        item: `${nome} (descrição)`,
        atual: descricao.length,
        limite: limites.descricaoCaracteres,
      })
      medidas.push({
        item: `${nome} (linhas)`,
        atual: linhas(texto),
        limite: ehSkill ? limites.skillLinhas : limites.agenteLinhas,
      })
    } else if (nome.includes('/references/')) {
      medidas.push({
        item: `${nome} (linhas)`,
        atual: linhas(texto),
        limite: limites.referenciaLinhas,
      })
    }
  }

  const progresso = join(raiz, 'PROGRESS.md')
  if (existsSync(progresso)) {
    medidas.push({
      item: 'PROGRESS.md (linhas)',
      atual: linhas(ler(progresso)),
      limite: limites.progressoLinhas,
    })
  }

  medidas.push({
    item: 'contexto fixo (tokens)',
    atual: Math.ceil(fixo / 4),
    limite: limites.contextoFixoTokens,
  })

  const mcp = join(raiz, '.mcp.json')
  if (existsSync(mcp)) {
    const servidores = Object.keys(JSON.parse(ler(mcp)).mcpServers ?? {})
    const semAval = servidores.filter((nome) => !limites.mcpAprovados.includes(nome))
    medidas.push({
      item: `servidores MCP sem aprovação (${semAval.join(', ') || 'nenhum'})`,
      atual: semAval.length,
      limite: 0,
    })
  }
  return medidas
}

/** @param {Medida[]} medidas */
export const estouradas = (medidas) => medidas.filter(({ atual, limite }) => atual > limite)
