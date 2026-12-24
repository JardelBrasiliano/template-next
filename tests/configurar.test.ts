// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const RAIZ = process.cwd()
const FORA = new Set(['node_modules', '.git', '.next', 'styled-system', 'estado'])
const projeto = JSON.parse(readFileSync(join(RAIZ, '.projeto.json'), 'utf8')) as Record<
  string,
  unknown
>
// Depois de /configurar, o módulo removido não existe mais para testar.
const ehTemplate = projeto.nome === '[NOME_DO_PROJETO]'

let copia: string

const ler = (rel: string): string => readFileSync(join(copia, rel), 'utf8')

function configurar(...args: string[]): string {
  return execFileSync(process.execPath, [join(copia, 'scripts/configurar.mjs'), ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

// O número da ADR dos módulos depende de quantas o template já tem.
function adrDosModulos(): string {
  const nome = readdirSync(join(copia, 'doc/tecnico/adr')).find((arquivo) =>
    arquivo.endsWith('-modulos-do-projeto.md'),
  )
  return `doc/tecnico/adr/${nome ?? 'ausente'}`
}

function textos(pasta: string): string[] {
  return (
    readdirSync(join(copia, pasta), { withFileTypes: true, recursive: true })
      .filter((item) => item.isFile())
      // O /briefing escreve aqui antes do /configurar, e pode citar o banco com razão.
      .filter((item) => !/doc\/(produto|specs\/\d{3}-)/.test(item.parentPath))
      .map((item) => readFileSync(join(item.parentPath, item.name), 'utf8'))
  )
}

describe.runIf(ehTemplate)('configurar', () => {
  beforeEach(() => {
    copia = mkdtempSync(join(tmpdir(), 'configurar-'))
    cpSync(RAIZ, copia, {
      recursive: true,
      filter: (origem) => !FORA.has(origem.split(/[\\/]/).pop() ?? ''),
    })
  })

  afterEach(() => {
    rmSync(copia, { recursive: true, force: true })
  })

  it('com --dry-run lista o que mudaria e não grava nada', () => {
    const saida = configurar('--supabase=false', '--dry-run')

    expect(saida).toContain('apaga   supabase')
    expect(existsSync(join(copia, 'supabase'))).toBe(true)
    expect(JSON.parse(ler('.projeto.json'))).toMatchObject({ supabase: true })
  })

  it('remove o módulo supabase sem deixar resto', () => {
    configurar('--nome=meu-app', '--supabase=false', '--responsivo=false', '--sem-instalar')

    expect(existsSync(join(copia, 'supabase'))).toBe(false)
    expect(existsSync(join(copia, 'src/@supabase'))).toBe(false)
    expect(ler('src/proxy.ts')).not.toMatch(/supabase|modulo:/i)
    expect(existsSync(join(copia, '.claude/skills/nova-migration'))).toBe(false)
    expect(ler('package.json')).not.toMatch(/supabase|db:/)
    expect(ler('.env.example')).not.toContain('SUPABASE')
    for (const pasta of ['.claude', 'doc', '.github']) {
      expect(textos(pasta).filter((texto) => /supabase|\brls\b|migration/i.test(texto))).toEqual([])
      expect(
        textos(pasta).filter((texto) => /(modulo|linha):(supabase|responsivo)/.test(texto)),
      ).toEqual([])
    }
    expect(ler(adrDosModulos())).toContain('Módulos ligados: `adr-rigido`.')
    expect(JSON.parse(ler('doc/template/manifesto.json')).regras).toContainEqual([
      'semente',
      'src/**',
    ])
    expect(JSON.parse(ler('package.json'))).toMatchObject({ name: 'meu-app' })
    expect(JSON.parse(ler('.projeto.json'))).toEqual({
      nome: 'meu-app',
      supabase: false,
      responsivo: false,
      adrRigido: true,
      e2e: false,
      template: projeto.template,
    })
    // O nome do template some dos textos, mas não da origem: a atualização precisa dela.
    expect(ler('.projeto.json')).toContain('"origem": "JardelBrasiliano/template-next"')
  })

  it('mantém o módulo ligado intacto e troca o nome', () => {
    configurar('--nome=meu-app', '--sem-instalar')

    expect(ler('supabase/config.jsonc')).toContain('"project_id": "meu-app"')
    expect(ler('src/constants/site.ts')).toContain("'meu-app'")
    expect(ler('src/env.ts')).toContain('modulo:supabase')
  })

  it('liga o e2e, e sem supabase o teste de fumaça não cita o banco', () => {
    configurar('--supabase=false', '--sem-instalar')
    configurar('--e2e=true', '--sem-instalar')

    expect(ler('tests/e2e/fumaca.spec.ts')).not.toMatch(/supabase/i)
    expect(ler('.github/workflows/e2e.yml')).not.toMatch(/supabase/i)
    expect(ler('package.json')).toContain('"test:e2e": "playwright test"')

    configurar('--e2e=false', '--sem-instalar')

    expect(existsSync(join(copia, 'playwright.config.ts'))).toBe(false)
    expect(ler('package.json')).not.toContain('test:e2e')
  })

  it('recusa religar módulo removido, opção desconhecida e nome inválido', () => {
    configurar('--supabase=false', '--sem-instalar')

    expect(() => configurar('--supabase=true', '--sem-instalar')).toThrow(/não dá para religar/)
    expect(() => configurar('--banco=false')).toThrow(/opção desconhecida/)
    expect(() => configurar('--nome=Meu App')).toThrow(/--nome usa só/)
  })
})
