import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SKILLS = '.claude/skills'
const AGENTES = '.claude/agents'

const skills = readdirSync(SKILLS).map((nome) => ({ nome, pasta: join(SKILLS, nome) }))
const agentes = readdirSync(AGENTES).map((arquivo) => join(AGENTES, arquivo))

function campo(texto: string, nome: string): string {
  const cabecalho = /^---\n([\s\S]*?)\n---/.exec(texto)?.[1] ?? ''
  return new RegExp(`^${nome}:\\s*(.+)$`, 'm').exec(cabecalho)?.[1]?.trim() ?? ''
}

/** Caminhos de apoio citados no texto, resolvidos a partir da pasta da skill. */
function citados(texto: string, pasta: string): string[] {
  const caminhos =
    texto.match(/(?:\.claude|scripts|references|templates)\/[\w./-]+\.(?:mjs|md|json|sql)/g) ?? []
  return caminhos.map((caminho) =>
    /^(references|templates)\//.test(caminho) ? join(pasta, caminho) : caminho,
  )
}

function markdowns(pasta: string): string[] {
  return readdirSync(pasta, { recursive: true, encoding: 'utf8' })
    .filter((arquivo) => arquivo.endsWith('.md'))
    .map((arquivo) => join(pasta, arquivo))
}

describe.each(skills)('skill $nome', ({ nome, pasta }) => {
  const texto = readFileSync(join(pasta, 'SKILL.md'), 'utf8')

  it('tem nome igual ao da pasta e descrição com quando usar e quando não usar', () => {
    expect(campo(texto, 'name')).toBe(nome)
    expect(campo(texto, 'description')).toMatch(/\bUse\b.*\b[Nn]ão (use|corrige)\b/)
    expect(campo(texto, 'model')).toMatch(/^(opus|sonnet|haiku|inherit|)$/)
  })

  // Sem `agent`, o fork abre o general-purpose, que começa com todas as ferramentas no contexto.
  it('em fork, escolhe um agente do projeto', () => {
    if (campo(texto, 'context') !== 'fork') return
    const nomes = agentes.map((arquivo) => campo(readFileSync(arquivo, 'utf8'), 'name'))
    expect(nomes).toContain(campo(texto, 'agent'))
  })

  it('só cita arquivo que existe', () => {
    const faltando = markdowns(pasta)
      .flatMap((arquivo) => citados(readFileSync(arquivo, 'utf8'), pasta))
      .filter((caminho) => !existsSync(caminho))
    expect(faltando).toEqual([])
  })

  it('tem referências de um nível só, todas citadas no SKILL.md', () => {
    const referencias = markdowns(pasta).filter((arquivo) =>
      dirname(arquivo).endsWith('references'),
    )
    for (const referencia of referencias) {
      expect(texto).toContain(referencia.slice(pasta.length + 1))
      expect(readFileSync(referencia, 'utf8')).not.toMatch(/`(\.claude\/)?references\/[\w-]+\.md`/)
    }
  })
})

describe.each(agentes)('agente %s', (arquivo) => {
  const texto = readFileSync(arquivo, 'utf8')

  it('declara modelo e ferramentas, e não abre outro agente', () => {
    expect(campo(texto, 'model')).toMatch(/^(opus|sonnet|haiku)$/)
    expect(campo(texto, 'tools')).not.toBe('')
    expect(campo(texto, 'tools')).not.toMatch(/\b(Agent|Task)\b/)
  })

  it('só cita arquivo que existe', () => {
    expect(citados(texto, '.claude').filter((caminho) => !existsSync(caminho))).toEqual([])
  })
})
