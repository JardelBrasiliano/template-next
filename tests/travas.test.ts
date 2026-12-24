// @vitest-environment node
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import type { Repo, Saida } from './apoio'
import { criarRepo } from './apoio'

const ADR = '# 0001. Usa X\n\n- Status: Aceita\n- Data: 2026-01-01\n\n## Decisão\n\nUsar X.\n'
// O nome ainda é um marcador, então o repositório é o template. Não é o marcador real: o /configurar
// o troca em todo arquivo de texto, este incluído.
const PROJETO_TEMPLATE = '{"nome":"[MARCADOR]"}\n'
const CHANGELOG = 'doc/template/CHANGELOG.md'
const SPEC = (status: string, texto = 'a', historico = ''): string =>
  `---\nnumero: 001\nstatus: ${status}\n---\n\n# Spec ${texto}\n\n## Histórico\n\n- 2026-01-01: criada.\n${historico}`

let repo: Repo

/** Confere o stage (pre-commit) e o intervalo (CI): os dois têm de concordar. */
function conferir(check: string, env: Record<string, string> = {}): Saida {
  repo.git('add', '-A')
  const noStage = repo.node(`scripts/travas/${check}.mjs`)
  repo.git('commit', '-q', '--allow-empty', '-m', 'x')
  const noIntervalo = repo.node(
    `scripts/travas/${check}.mjs`,
    ['--range', 'main...HEAD'],
    undefined,
    env,
  )

  expect(noIntervalo.codigo).toBe(noStage.codigo)
  return noIntervalo
}

beforeEach(() => {
  repo = criarRepo()
  repo.gravar('doc/tecnico/adr/0001-usa-x.md', ADR)
  repo.gravar('doc/produto/produto.md', '# Produto\n')
  repo.gravar('doc/produto/decisoes.md', '| Data | Decisão |\n| --- | --- |\n| 2026-01-01 | a |\n')
  repo.gravar('doc/specs/001-a/spec.md', SPEC('aprovada'))
  repo.gravar('package.json', '{"dependencies":{"react":"1"}}')
  // modulo:supabase
  repo.gravar(
    'supabase/migrations/1_a.sql',
    'create table public.itens (id int);\nalter table public.itens enable row level security;\n',
  )
  repo.gravar('supabase/tests/database/itens.test.sql', 'select * from itens;\n')
  // /modulo:supabase
  repo.commit('base')
  repo.git('switch', '-q', '-c', 'feat/x')
})

afterEach(() => repo.apagar())

describe('checks do pre-commit e do CI', () => {
  // modulo:adr-rigido
  it('check-adr: doc técnico muda só com ADR nova', () => {
    repo.gravar('doc/tecnico/testes.md', 'outra regra\n')
    expect(conferir('check-adr').erro).toContain('sem ADR nova')

    repo.git('reset', '-q', '--soft', 'main')
    repo.gravar('doc/tecnico/adr/0002-y.md', ADR)
    expect(conferir('check-adr').codigo).toBe(0)
  })

  it('check-adr no template: doc técnico muda com o CHANGELOG, e ADR nova é recusada', () => {
    repo.gravar('.projeto.json', PROJETO_TEMPLATE)
    repo.gravar('doc/tecnico/testes.md', 'outra regra\n')
    expect(conferir('check-adr').erro).toContain(`sem entrada em ${CHANGELOG}`)

    repo.git('reset', '-q', '--soft', 'main')
    repo.gravar(CHANGELOG, '# Changelog\n\n## [Não lançado]\n\n- outra regra\n')
    expect(conferir('check-adr').codigo).toBe(0)

    repo.git('reset', '-q', '--soft', 'main')
    repo.gravar('doc/tecnico/adr/0002-y.md', ADR)
    expect(conferir('check-adr').erro).toContain('criar ADR no template')

    // Depois do /configurar o nome é do produto, e a ADR volta a ser o registro.
    repo.git('reset', '-q', '--soft', 'main')
    repo.gravar('.projeto.json', '{"nome":"meu-app"}\n')
    expect(conferir('check-adr').codigo).toBe(0)
  })

  it('check-adr no projeto: a atualização do template já tem registro, o CHANGELOG dele', () => {
    const projeto = (versao: string): string =>
      `{"nome":"meu-app","template":{"origem":"dono/modelo","versao":"${versao}"}}\n`
    repo.gravar('.projeto.json', projeto('1.0.0'))
    repo.commit('projeto')
    repo.git('switch', '-q', '-c', 'chore/atualiza')
    repo.gravar('doc/tecnico/testes.md', 'regra que veio do template\n')
    repo.gravar('.projeto.json', projeto('1.1.0'))
    repo.git('add', '-A')
    expect(repo.node('scripts/travas/check-adr.mjs').codigo).toBe(0)

    repo.gravar('.projeto.json', projeto('1.0.0'))
    repo.git('add', '-A')
    expect(repo.node('scripts/travas/check-adr.mjs').erro).toContain('sem ADR nova')
  })
  // /modulo:adr-rigido

  it('check-adr-imutavel: ADR aceita não muda nem some', () => {
    const adr = 'doc/tecnico/adr/0001-usa-x.md'
    repo.gravar(adr, ADR.replace('Aceita', 'Substituída por 0002'))
    expect(conferir('check-adr-imutavel').codigo).toBe(0)

    repo.git('reset', '-q', '--hard', 'main')
    rmSync(join(repo.pasta, adr))
    expect(conferir('check-adr-imutavel').codigo).toBe(1)

    // No template não há ADR a proteger.
    repo.git('reset', '-q', '--hard', 'main')
    repo.gravar('.projeto.json', PROJETO_TEMPLATE)
    rmSync(join(repo.pasta, adr))
    expect(conferir('check-adr-imutavel').codigo).toBe(0)
  })

  it('check-manifesto: no template, arquivo novo precisa de regra no manifesto', () => {
    repo.gravar('.projeto.json', PROJETO_TEMPLATE)
    repo.gravar('solto.txt', 'x')
    expect(conferir('check-manifesto').erro).toContain('solto.txt')

    repo.git('reset', '-q', '--hard', 'main')
    repo.gravar('.projeto.json', PROJETO_TEMPLATE)
    repo.gravar('scripts/novo.mjs', 'export {}\n')
    expect(conferir('check-manifesto').codigo).toBe(0)

    // No projeto, o manifesto é só do atualizador.
    repo.git('reset', '-q', '--hard', 'main')
    repo.gravar('solto.txt', 'x')
    expect(conferir('check-manifesto').codigo).toBe(0)
  })

  it('pre-push: o projeto não manda código para o repositório do template', () => {
    const push = (endereco: string): number | null =>
      repo.node('scripts/travas/pre-push.mjs', ['origin', endereco]).codigo
    repo.gravar(
      '.projeto.json',
      '{"nome":"meu-app","template":{"origem":"Dono/Modelo","versao":"1.0.0"}}\n',
    )
    expect(push('git@github.com:dono/modelo.git')).toBe(1)
    expect(push('https://github.com/Dono/Modelo')).toBe(1)
    expect(
      repo.node('scripts/travas/pre-push.mjs', ['origin', 'git@github.com:dono/modelo.git']).erro,
    ).toContain('repositório do template')
    expect(push('git@github.com:dono/meu-app.git')).toBe(0)

    repo.gravar('.projeto.json', PROJETO_TEMPLATE)
    expect(push('git@github.com:dono/modelo.git')).toBe(0)
  })

  it('check-produto: mudança no produto exige linha nova em decisoes.md', () => {
    repo.gravar('doc/produto/produto.md', '# Outro\n')
    expect(conferir('check-produto').erro).toContain('sem decisão registrada')

    repo.git('reset', '-q', '--soft', 'main')
    repo.gravar(
      'doc/produto/decisoes.md',
      '| Data | Decisão |\n| --- | --- |\n| 2026-01-02 | b |\n| 2026-01-01 | a |\n',
    )
    expect(conferir('check-produto').codigo).toBe(0)
  })

  it('check-specs: spec aprovada muda só o status, ou com Histórico', () => {
    const spec = 'doc/specs/001-a/spec.md'
    repo.gravar(spec, SPEC('concluída'))
    expect(conferir('check-specs').codigo).toBe(0)

    repo.git('reset', '-q', '--hard', 'main')
    repo.gravar(spec, SPEC('aprovada', 'b'))
    expect(conferir('check-specs').erro).toContain('/spec reabrir 001')

    repo.git('reset', '-q', '--hard', 'main')
    repo.gravar(spec, SPEC('aprovada', 'b', '- 2026-01-02: reaberta, faltava o vazio.\n'))
    expect(conferir('check-specs').codigo).toBe(0)
  })

  it('check-specs: spec que vai para concluidas/ é conferida no lugar novo', () => {
    const pasta = join(repo.pasta, 'doc/specs/001-a')
    const destino = 'doc/specs/concluidas/001-a/spec.md'
    rmSync(pasta, { recursive: true })
    repo.gravar(destino, SPEC('concluída'))
    expect(conferir('check-specs').codigo).toBe(0)

    repo.git('reset', '-q', '--hard', 'main')
    rmSync(pasta, { recursive: true })
    repo.gravar(destino, SPEC('concluída', 'b'))
    expect(conferir('check-specs').erro).toContain('/spec reabrir 001')

    repo.git('reset', '-q', '--hard', 'main')
    rmSync(pasta, { recursive: true })
    expect(conferir('check-specs').erro).toContain('/spec reabrir 001')
  })

  it('check-specs: só a spec técnica pode ser apagada', () => {
    const pasta = 'doc/specs/002-b'
    const tecnica = `${SPEC('aprovada')}
## Comportamento

Nada muda para a pessoa. O cálculo sai da tela.

## Regras de negócio

Nenhuma

## Dados

Nenhum.

## Telas de referência

Nenhuma tela.
`
    const apagar = (texto: string): Saida => {
      repo.git('switch', '-q', 'main')
      repo.gravar(`${pasta}/spec.md`, texto)
      repo.commit('spec 002')
      repo.git('switch', '-q', '-C', 'feat/x')
      rmSync(join(repo.pasta, pasta), { recursive: true })
      return conferir('check-specs')
    }

    expect(apagar(tecnica).codigo).toBe(0)
    for (const [frase, outra] of [
      ['Nada muda para a pessoa.', 'Nada muda para a pessoa, só o botão.'],
      ['Nenhuma\n', 'RN01\n'],
      ['Nenhum.', 'Nenhum dado novo, mas a permissão muda.'],
      ['Nenhuma tela.', '[SEM DESIGN]'],
      ['## Dados', '## Outra'],
    ] as const) {
      expect(tecnica).toContain(frase)
      expect(apagar(tecnica.replace(frase, outra)).erro).toContain('/spec reabrir 002')
    }
  })

  it('check-dependencias: pacote novo exige ADR; troca de versão não', () => {
    repo.gravar('package.json', '{"dependencies":{"react":"2"}}')
    expect(conferir('check-dependencias').codigo).toBe(0)

    repo.git('reset', '-q', '--hard', 'main')
    repo.gravar('package.json', '{"dependencies":{"react":"1","zod":"4"}}')
    expect(conferir('check-dependencias').erro).toContain('zod')

    repo.git('reset', '-q', '--soft', 'main')
    repo.gravar('doc/tecnico/adr/0002-zod.md', ADR)
    expect(conferir('check-dependencias').codigo).toBe(0)

    repo.git('reset', '-q', '--hard', 'main')
    repo.gravar('.projeto.json', PROJETO_TEMPLATE)
    repo.gravar('package.json', '{"dependencies":{"react":"1","zod":"4"}}')
    expect(conferir('check-dependencias').erro).toContain(CHANGELOG)

    repo.git('reset', '-q', '--soft', 'main')
    repo.gravar(CHANGELOG, '# Changelog\n\n## [Não lançado]\n\n- zod\n')
    expect(conferir('check-dependencias').codigo).toBe(0)
  })

  it('check-estrutura e check-segredos olham os arquivos novos', () => {
    repo.gravar('src/utils/data.ts', 'export {}\n')
    expect(conferir('check-estrutura').codigo).toBe(0)
    expect(conferir('check-segredos').codigo).toBe(0)

    repo.gravar('src/lib/data.ts', 'process.env.NEXT_PUBLIC_TOKEN\n')
    repo.git('add', '-A')
    expect(repo.node('scripts/travas/check-estrutura.mjs').erro).toContain('src/lib/')
    expect(repo.node('scripts/travas/check-segredos.mjs').erro).toContain('NEXT_PUBLIC_TOKEN')
  })

  it('check-branch: recusa commit na main, e PR para a main que não vem da dev', () => {
    const check = 'scripts/travas/check-branch.mjs'
    const pr = (origem: string, destino: string): number | null =>
      repo.node(check, ['--range', 'main...HEAD'], undefined, {
        GITHUB_BASE_REF: destino,
        GITHUB_HEAD_REF: origem,
      }).codigo

    expect(repo.node(check).codigo).toBe(0)
    repo.git('switch', '-q', 'main')
    expect(repo.node(check).codigo).toBe(1)
    expect(pr('feat/x', 'dev')).toBe(0)
    expect(pr('feat/x', 'main')).toBe(1)
    expect(pr('dev', 'main')).toBe(0)
  })

  it('check-orcamento: acusa o que passou do limite', () => {
    repo.gravar('PROGRESS.md', '- x\n'.repeat(61))
    expect(repo.node('scripts/travas/check-orcamento.mjs').erro).toContain('PROGRESS.md')

    repo.gravar('PROGRESS.md', '# PROGRESS\n')
    expect(repo.node('scripts/travas/check-orcamento.mjs').codigo).toBe(0)
  })
  // modulo:supabase

  it('check-migrations: a que está na base não muda; a nova entra', () => {
    repo.gravar('supabase/migrations/2_b.sql', 'select 1;\n')
    expect(conferir('check-migrations').codigo).toBe(0)

    repo.gravar('supabase/migrations/1_a.sql', 'select 1;\n')
    repo.git('add', '-A')
    expect(repo.node('scripts/travas/check-migrations.mjs').erro).toContain('1_a.sql')
  })

  it('check-rls: tabela nova precisa de RLS e de teste', () => {
    expect(repo.node('scripts/travas/check-rls.mjs').codigo).toBe(0)

    repo.gravar(
      'supabase/migrations/2_b.sql',
      'create table if not exists public.pedidos (id int);\n',
    )
    const { erro } = repo.node('scripts/travas/check-rls.mjs')
    expect(erro).toContain('tabela pedidos: não liga RLS e não tem teste')
  })
  // /modulo:supabase

  it('todas.mjs passa no primeiro commit e acusa com o nome do check', () => {
    const novo = criarRepo()
    novo.git('add', '-A')
    expect(novo.node('scripts/travas/todas.mjs').texto).toContain('nenhum bloqueio')
    novo.apagar()

    repo.gravar('src/lib/a.ts', 'export {}\n')
    repo.git('add', '-A')
    expect(repo.node('scripts/travas/todas.mjs').erro).toContain('[check-estrutura]')
  })
})

describe('rotacionar-progresso', () => {
  it('move as entregas mais antigas para o mês delas e respeita o limite', () => {
    const entregas = Array.from(
      { length: 70 },
      (_, i) => `- 2026-${i < 40 ? '02' : '01'}-10: entrega ${i}`,
    )
    repo.gravar(
      'PROGRESS.md',
      `# PROGRESS\n\n## Últimas entregas\n\n${entregas.join('\n')}\n\n## Suposições\n\n- fica\n`,
    )

    repo.node('scripts/rotacionar-progresso.mjs')
    const atual = readFileSync(join(repo.pasta, 'PROGRESS.md'), 'utf8')

    expect(atual.trimEnd().split('\n').length).toBe(60)
    expect(atual).toContain('entrega 0\n')
    expect(atual).toContain('- fica')
    expect(atual).not.toContain('entrega 69')
    expect(readFileSync(join(repo.pasta, 'doc/historico/2026-01.md'), 'utf8')).toContain(
      'entrega 69',
    )
    expect(existsSync(join(repo.pasta, 'doc/historico/2026-02.md'))).toBe(false)
  })
})
