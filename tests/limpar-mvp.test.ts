// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { semUso } from '../scripts/limpar-mvp.mjs'
import { criarRepo, type Repo, type Saida } from './apoio'

const MVP = 'doc/produto/mvp.md'
const CUIDADOS = 'doc/produto/prompt-mvp.md'
const DECISOES = 'doc/produto/decisoes.md'
const ROADMAP = 'doc/produto/roadmap/README.md'

let repo: Repo

const spec = (numero: string, status: string): string =>
  `---\nnumero: ${numero}\nstatus: ${status}\n---\n\n# ${numero}. Tela\n`
const limpar = (...args: string[]): Saida =>
  repo.node('scripts/limpar-mvp.mjs', ['--sem-knip', ...args])
const ler = (rel: string): string => readFileSync(join(repo.pasta, rel), 'utf8')
const existe = (rel: string): boolean => existsSync(join(repo.pasta, rel))
const iniciar = (): string => repo.node('.claude/hooks/contexto-inicial.mjs', [], {}).texto
const estado = (): { fase: string; funil: boolean } =>
  JSON.parse(repo.node('.claude/skills/briefing/scripts/estado.mjs').texto) as {
    fase: string
    funil: boolean
  }
const fase = (): string => estado().fase

/** Conclui a 902, a última do MVP. */
function concluirTudo(): void {
  repo.git('rm', '-rq', 'doc/specs/902-tela')
  repo.gravar('doc/specs/concluidas/902-tela/spec.md', spec('902', 'concluída'))
  repo.commit('feat: conclui a 902')
}

beforeEach(() => {
  repo = criarRepo()
  repo.gravar(
    MVP,
    '# MVP\n\n| Ordem | Spec |\n| --- | --- |\n| 1 | 901-tela |\n| 2 | 902-tela |\n\n## Feito à mão por enquanto\n\n- aprovar cadastro, até passar de 1 hora\n  por semana\n- [tarefa que o dono faz por fora]\n',
  )
  repo.gravar(CUIDADOS, '# Cuidados do MVP\n')
  repo.gravar('doc/produto/produto.md', '# Produto\n')
  repo.gravar(
    DECISOES,
    '# Decisões\n\n| Data | Funcionalidade | Decisão | Motivo |\n| --- | --- | --- | --- |\n| 2026-01-01 | Briefing inicial | entra | corte |\n',
  )
  repo.gravar(ROADMAP, '# Roadmap\n')
  repo.gravar('PROGRESS.md', '- Fase: MVP em construção\n- Próximo passo: /implementar mvp\n')
  repo.gravar('src/utils/data.ts', '// regra da spec 901\nexport const dia = 1\n')
  repo.gravar('doc/specs/concluidas/901-tela/spec.md', spec('901', 'concluída'))
  repo.gravar('doc/specs/902-tela/spec.md', spec('902', 'aprovada'))
  repo.commit('docs: briefing')
})

afterEach(() => repo.apagar())

describe('mvp:limpar', () => {
  it('recusa enquanto falta spec, e o início da sessão não lembra de nada', () => {
    const { codigo, erro } = limpar('--aplicar')

    expect(codigo).toBe(1)
    expect(erro).toContain('902')
    expect(existe(MVP)).toBe(true)
    expect(iniciar()).not.toContain('mvp:limpar')
    expect(fase()).toBe('antes de lançar')
  })

  it('sem --aplicar, lista o que sai e o que revisar, e não grava nada', () => {
    concluirTudo()
    const { codigo, texto } = limpar()

    expect(codigo).toBe(0)
    expect(texto).toContain(MVP)
    expect(texto).toContain(CUIDADOS)
    expect(texto).toContain('src/utils/data.ts:1')
    expect(repo.git('status', '--porcelain')).toBe('')
    expect(iniciar()).toContain('pnpm mvp:limpar')
    expect(fase()).toBe('no ar')
  })

  it('o /briefing só lê o funil com o app no ar e o analytics ligado', () => {
    repo.gravar('.projeto.json', '{"nome":"meu-app","analytics":true}\n')
    expect(estado().funil).toBe(false)
    concluirTudo()
    expect(estado().funil).toBe(true)
    repo.gravar('.projeto.json', '{"nome":"meu-app","analytics":false}\n')
    expect(estado().funil).toBe(false)
  })

  it('com --aplicar, apaga, guarda as tarefas manuais e passa na trava de produto', () => {
    concluirTudo()

    expect(limpar('--aplicar').codigo).toBe(0)
    expect(existe(MVP)).toBe(false)
    expect(existe(CUIDADOS)).toBe(false)
    expect(existe('doc/specs/concluidas/901-tela/spec.md')).toBe(true)
    expect(ler(ROADMAP)).toContain('- aprovar cadastro, até passar de 1 hora\n  por semana')
    expect(ler(ROADMAP)).not.toContain('[tarefa')
    expect(ler(DECISOES)).toMatch(/--- \|\n\| \d{4}-\d{2}-\d{2} \| MVP \| entregue .*901, 902/)
    expect(ler('PROGRESS.md')).not.toMatch(/mvp/i)
    expect(iniciar()).not.toContain('mvp:limpar')
    expect(fase()).toBe('no ar')

    repo.git('add', '-A')
    expect(repo.node('scripts/travas/check-produto.mjs').codigo).toBe(0)
    expect(limpar().texto).toContain('Nada a limpar')
  })

  it('com mudança sem commit em doc/produto/, não apaga: o git não teria a cópia', () => {
    concluirTudo()
    repo.gravar(CUIDADOS, '# Cuidados do MVP\n\nnota nova\n')

    expect(limpar('--aplicar').codigo).toBe(1)
    expect(existe(CUIDADOS)).toBe(true)
  })
})

it('semUso mostra só o src/ e os pacotes, sem o que é gerado', () => {
  const saida = semUso({
    issues: [
      { file: 'scripts/design.mjs', files: [{ name: 'scripts/design.mjs' }] },
      { file: 'src/@supabase/database.types.ts', files: [{ name: 'x' }] },
      { file: 'src/utils/velho.ts', files: [{ name: 'src/utils/velho.ts' }] },
      { file: 'src/utils/a.ts', exports: [{ name: 'um' }], types: [{ name: 'Dois' }] },
      { file: 'package.json', dependencies: [{ name: 'left-pad' }] },
    ],
  })

  expect(saida).toEqual({
    arquivos: ['src/utils/velho.ts'],
    exports: ['src/utils/a.ts: um, Dois'],
    pacotes: ['left-pad'],
  })
})
