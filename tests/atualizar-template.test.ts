// @vitest-environment node
import { execFileSync } from 'node:child_process'
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { classificar, lerManifesto, MANIFESTO } from '../scripts/travas/manifesto.mjs'

const RAIZ = process.cwd()
const FORA = new Set([
  'node_modules',
  '.git',
  '.next',
  'styled-system',
  'estado',
  'coverage',
  '.vitest',
])
const { nome } = JSON.parse(readFileSync(join(RAIZ, '.projeto.json'), 'utf8')) as { nome: string }
// Depois do /configurar o repositório não é mais o template, e o cenário deixa de existir.
const ehTemplate = /^\[.+\]$/.test(nome)

interface Saida {
  codigo: number
  texto: string
  erro: string
}

let pasta: string
let modelo: string
let produto: string
let commitDaV1: string
let commitDoProjeto: string

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
const configurarGit = (cwd: string): void => {
  git(cwd, 'config', 'user.email', 'teste@example.com')
  git(cwd, 'config', 'user.name', 'Teste')
  git(cwd, 'config', 'commit.gpgsign', 'false')
  git(cwd, 'config', 'core.hooksPath', '/dev/null')
}
const commitar = (cwd: string, mensagem: string): void => {
  git(cwd, 'add', '-A')
  git(cwd, 'commit', '-q', '--allow-empty', '-m', mensagem)
}
const ler = (base: string, rel: string): string => readFileSync(join(base, rel), 'utf8')
const existe = (base: string, rel: string): boolean => existsSync(join(base, rel))
const gravar = (base: string, rel: string, texto: string): void => {
  mkdirSync(dirname(join(base, rel)), { recursive: true })
  writeFileSync(join(base, rel), texto)
}
const PRETTIER = join(RAIZ, 'node_modules/prettier/bin/prettier.cjs')
const formatar = (cwd: string): void => {
  execFileSync(process.execPath, [PRETTIER, '--write', '--log-level', 'silent', '.'], { cwd })
}
const trocarTitulo = (base: string, rel: string, titulo: string): void =>
  gravar(base, rel, ler(base, rel).replace(/^# .*$/m, `# ${titulo}`))

function atualizar(cwd: string, ...args: string[]): Saida {
  try {
    const texto = execFileSync(
      process.execPath,
      [join(cwd, 'scripts/atualizar-template.mjs'), ...args],
      { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    )
    return { codigo: 0, texto, erro: '' }
  } catch (erro) {
    const { status, stdout, stderr } = erro as { status: number; stdout: string; stderr: string }
    return { codigo: status, texto: stdout, erro: stderr }
  }
}

describe.runIf(ehTemplate)('template:atualizar', () => {
  beforeAll(() => {
    pasta = mkdtempSync(join(tmpdir(), 'atualizar-'))
    modelo = join(pasta, 'modelo')
    cpSync(RAIZ, modelo, { recursive: true, filter: (origem) => !FORA.has(basename(origem)) })
    git(modelo, 'init', '-q', '-b', 'main')
    configurarGit(modelo)
    commitar(modelo, 'v1')
    git(modelo, 'tag', 'v1.0.0')
    commitDaV1 = git(modelo, 'rev-parse', 'HEAD').trim()

    // A 1.1.0 mexe num arquivo de cada caso.
    appendFileSync(join(modelo, 'doc/tecnico/testes.md'), '\nLinha nova do template.\n')
    trocarTitulo(modelo, 'doc/tecnico/deploy.md', 'Deploy, versão nova')
    trocarTitulo(modelo, 'doc/tecnico/arquitetura.md', 'Arquitetura do template')
    gravar(modelo, 'scripts/novo-do-template.mjs', '// novo\n')
    appendFileSync(join(modelo, 'doc/tecnico/rls-e-permissoes.md'), '\nMudou no banco.\n')
    appendFileSync(join(modelo, 'src/features/inicio/Inicio/index.tsx'), '\n// marca da 1.1.0\n')
    gravar(modelo, 'src/features/extra/Extra/index.tsx', 'export {}\n')
    gravar(modelo, 'doc/produto/novo.md', '# Do template\n')
    rmSync(join(modelo, 'doc/tecnico/react-query.md'))
    // O configurar regrava o travas.json ao tirar o banco; sem o prettier nas cópias, este arquivo
    // que o projeto não tocou daria conflito falso.
    const travas = JSON.parse(ler(modelo, '.claude/travas/travas.json')) as {
      contexto: { caminhos: string[] }
    }
    travas.contexto.caminhos.push('.novo-caminho')
    gravar(modelo, '.claude/travas/travas.json', `${JSON.stringify(travas, null, 2)}\n`)
    formatar(modelo)
    const pacote = JSON.parse(ler(modelo, 'package.json')) as {
      devDependencies: Record<string, string>
    }
    pacote.devDependencies['nova-lib'] = '1.0.0'
    gravar(modelo, 'package.json', `${JSON.stringify(pacote, null, 2)}\n`)
    gravar(
      modelo,
      'doc/template/CHANGELOG.md',
      ler(modelo, 'doc/template/CHANGELOG.md').replace(
        '## [Não lançado]',
        '## [Não lançado]\n\n## [1.1.0] - 2026-12-25\n\n### Adicionado\n\n- Novidade da 1.1.',
      ),
    )
    commitar(modelo, 'v1.1')
    git(modelo, 'tag', 'v1.1.0')

    // O projeto nasce da 1.0.0, sem o banco, e muda dois arquivos do template.
    produto = join(pasta, 'produto')
    git(pasta, 'clone', '-q', '--branch', 'v1.0.0', modelo, produto)
    configurarGit(produto)
    git(produto, 'switch', '-q', '-c', 'main')
    execFileSync(
      process.execPath,
      [
        join(produto, 'scripts/configurar.mjs'),
        '--nome=meu-app',
        '--supabase=false',
        '--sem-instalar',
      ],
      { cwd: produto, stdio: 'pipe', env: { ...process.env, CONFIGURAR_RAIZ: produto } },
    )
    const projeto = JSON.parse(ler(produto, '.projeto.json')) as {
      template: Record<string, string>
    }
    projeto.template.origem = modelo
    gravar(produto, '.projeto.json', `${JSON.stringify(projeto, null, 2)}\n`)
    // Como o /configurar de verdade: as dependências instaladas e o prettier rodado.
    symlinkSync(join(RAIZ, 'node_modules'), join(produto, 'node_modules'))
    appendFileSync(join(produto, '.git/info/exclude'), '\nnode_modules\n')
    formatar(produto)
    appendFileSync(join(produto, 'doc/tecnico/deploy.md'), '\nLinha do projeto.\n')
    trocarTitulo(produto, 'doc/tecnico/arquitetura.md', 'Arquitetura do projeto')
    gravar(produto, 'doc/specs/003-antiga/spec.md', '---\nstatus: concluída\n---\n\n# Antiga\n')
    gravar(produto, 'doc/specs/003-antiga/plano.md', '# Plano 003\n')
    gravar(
      produto,
      'doc/specs/concluidas/002-movida/spec.md',
      '---\nstatus: concluída\n---\n\n# Movida\n',
    )
    gravar(produto, 'doc/specs/concluidas/002-movida/plano.md', '# Plano 002\n')
    gravar(produto, 'doc/specs/004-aberta/spec.md', '---\nstatus: aprovada\n---\n\n# Aberta\n')
    gravar(produto, 'doc/specs/004-aberta/plano.md', '# Plano 004\n')
    commitar(produto, 'chore: configura o projeto')
    commitDoProjeto = git(produto, 'rev-parse', 'HEAD').trim()
    git(produto, 'switch', '-q', '-c', 'chore/atualiza')
  }, 120_000)

  // Cada caso começa do projeto recém-configurado, sem depender do anterior.
  beforeEach(() => {
    git(produto, 'switch', '-q', '-f', 'chore/atualiza')
    git(produto, 'reset', '-q', '--hard', commitDoProjeto)
    git(produto, 'clean', '-q', '-fd')
  })

  afterAll(() => {
    rmSync(pasta, { recursive: true, force: true })
  })

  it('recusa no template, com arquivo sem commit e na branch protegida', () => {
    expect(atualizar(modelo).erro).toContain('próprio template')

    gravar(produto, 'solto.txt', 'x')
    expect(atualizar(produto).erro).toContain('sem commit')
    rmSync(join(produto, 'solto.txt'))

    git(produto, 'switch', '-q', 'main')
    expect(atualizar(produto).erro).toContain('na main não')
    git(produto, 'switch', '-q', 'chore/atualiza')
  })

  it('com --dry-run mostra o que faria e não grava nada', () => {
    const { codigo, texto } = atualizar(produto, '--dry-run')

    expect(codigo).toBe(0)
    expect(texto).toContain('simulação')
    expect(texto).toMatch(/CONFLITO\s+doc\/tecnico\/arquitetura\.md/)
    expect(git(produto, 'status', '--porcelain')).toBe('')
  }, 60_000)

  it('atualiza, mescla, marca o conflito e não toca no que é do projeto', () => {
    const { codigo, texto } = atualizar(produto)

    expect(codigo).toBe(1)
    expect(ler(produto, 'doc/tecnico/testes.md')).toContain('Linha nova do template.')
    expect(ler(produto, 'doc/tecnico/deploy.md')).toContain('# Deploy, versão nova')
    expect(ler(produto, 'doc/tecnico/deploy.md')).toContain('Linha do projeto.')
    expect(ler(produto, 'doc/tecnico/arquitetura.md')).toContain('<<<<<<< projeto')
    expect(ler(produto, 'doc/tecnico/arquitetura.md')).toContain('>>>>>>> template 1.1.0')
    expect(existe(produto, 'scripts/novo-do-template.mjs')).toBe(true)
    expect(existe(produto, 'doc/tecnico/react-query.md')).toBe(false)
    expect(ler(produto, '.claude/travas/travas.json')).toContain('.novo-caminho')
    expect(texto).not.toMatch(/CONFLITO\s+\.claude\/travas\/travas\.json/)
    expect(texto).toMatch(/CONFLITO\s+doc\/tecnico\/arquitetura\.md/)
    // Módulo desligado não volta; semente só nasce; o que é do projeto não muda.
    expect(existe(produto, 'doc/tecnico/rls-e-permissoes.md')).toBe(false)
    expect(ler(produto, 'src/features/inicio/Inicio/index.tsx')).not.toContain('marca da 1.1.0')
    expect(existe(produto, 'src/features/extra/Extra/index.tsx')).toBe(true)
    expect(existe(produto, 'doc/produto/novo.md')).toBe(false)
    expect(ler(produto, 'package.json')).not.toContain('nova-lib')
    expect(texto).toContain('devDependencies.nova-lib: (nada) → 1.0.0')
    expect(texto).toContain('Novidade da 1.1.')
    // A migração das specs é da 1.0.0, e o projeto já nasceu nela.
    expect(existe(produto, 'doc/specs/003-antiga/spec.md')).toBe(true)
    expect(existe(produto, 'doc/specs/003-antiga/plano.md')).toBe(true)
    expect(JSON.parse(ler(produto, '.projeto.json'))).toMatchObject({
      nome: 'meu-app',
      template: { origem: modelo, versao: '1.1.0' },
    })

    commitar(produto, 'chore: atualiza o template para 1.1.0')
    expect(atualizar(produto).texto).toContain('já está na versão 1.1.0')
  }, 60_000)

  it('com --base de antes da versão, roda a migração das specs concluídas', () => {
    const { texto } = atualizar(produto, `--base=${commitDaV1}`)

    expect(texto).toContain('migração')
    expect(existe(produto, 'doc/specs/concluidas/003-antiga/spec.md')).toBe(true)
    expect(existe(produto, 'doc/specs/003-antiga')).toBe(false)
  }, 60_000)

  it('a migração apaga só o plano das concluídas, e a simulação lista sem apagar', () => {
    const linha = /plano\.md de spec concluída sai do repositório \((.+)\)/

    const simulado = atualizar(produto, `--base=${commitDaV1}`, '--dry-run').texto
    expect(linha.exec(simulado)?.[1]?.split(', ').sort()).toEqual(['002-movida', '003-antiga'])
    expect(git(produto, 'status', '--porcelain')).toBe('')

    const { texto } = atualizar(produto, `--base=${commitDaV1}`)
    expect(linha.exec(texto)?.[1]?.split(', ').sort()).toEqual(['002-movida', '003-antiga'])
    expect(existe(produto, 'doc/specs/concluidas/002-movida/spec.md')).toBe(true)
    expect(existe(produto, 'doc/specs/concluidas/002-movida/plano.md')).toBe(false)
    expect(existe(produto, 'doc/specs/concluidas/003-antiga/plano.md')).toBe(false)
    expect(existe(produto, 'doc/specs/004-aberta/plano.md')).toBe(true)
  }, 60_000)

  it('todo arquivo do template tem regra no manifesto, até os de módulo guardado', () => {
    const regras = lerManifesto(ler(RAIZ, MANIFESTO))
    const arquivos = git(RAIZ, 'ls-files', '--cached', '--others', '--exclude-standard')
      .split('\n')
      .filter((rel) => rel && existsSync(join(RAIZ, rel)))
    // O módulo religável guarda em modules/<nome>/files/ o que vai para a raiz quando ligado.
    const guardados = readdirSync(join(RAIZ, 'modules')).flatMap((modulo) => {
      const base = join(RAIZ, 'modules', modulo, 'files')
      return existsSync(base)
        ? readdirSync(base, { recursive: true, withFileTypes: true })
            .filter((item) => item.isFile())
            .map((item) => join(item.parentPath, item.name).slice(base.length + 1))
        : []
    })

    expect(arquivos.length).toBeGreaterThan(0)
    expect(guardados).toContain('playwright.config.ts')
    expect([...arquivos, ...guardados].filter((rel) => classificar(regras, rel) === null)).toEqual(
      [],
    )
  })
})
