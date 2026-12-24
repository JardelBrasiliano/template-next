// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { criarRepo, type Repo, type Saida } from './apoio'

let repo: Repo

const alcance = (...args: string[]): Saida =>
  repo.node('.claude/skills/auditar/scripts/alcance.mjs', args)
const hash = (): string => repo.git('rev-parse', '--short', 'HEAD').trim()
const criar = (rel: string, mensagem: string, conteudo = 'export const a = 1\n'): void => {
  repo.gravar(rel, conteudo)
  repo.commit(mensagem)
}

beforeEach(() => {
  repo = criarRepo()
  repo.gravar('package.json', '{"dependencies":{"next":"1.0.0"}}\n')
  repo.commit('chore: base')
  repo.git('switch', '-q', '-c', 'dev')
})

afterEach(() => repo.apagar())

describe('alcance.mjs, no PR para a dev', () => {
  beforeEach(() => {
    repo.git('switch', '-q', '-c', 'feat/001-lista')
  })

  it('sem nenhuma revisão anotada, lista tudo o que mudou, fora doc do dono e imagem', () => {
    criar('src/utils/soma.ts', 'feat: soma')
    criar('doc/specs/901-x/spec.md', 'docs: spec')
    criar('public/logo.png', 'feat: logo')

    const { texto } = alcance()

    expect(texto).toContain('- src/utils/soma.ts')
    expect(texto).not.toContain('spec.md')
    expect(texto).not.toContain('logo.png')
  })

  it('pula o que o revisor leu e lê a correção feita depois', () => {
    const base = hash()
    criar('src/utils/soma.ts', 'feat: soma')
    criar('src/utils/total.ts', 'feat: total')
    const fim = hash()
    criar('PROGRESS.md', `chore: fecha a spec\n\nRevisado: ${base}..${fim}`)

    expect(alcance().texto).toContain('o revisor já leu 2')
    expect(alcance().texto).toContain('Nada para ler')

    criar('src/utils/total.ts', 'fix: total', 'export const a = 2\n')

    expect(alcance().texto).toContain('- src/utils/total.ts')
    expect(alcance().texto).not.toContain('soma.ts')
  })

  it('com o hash que um rebase apagou, lê tudo de novo', () => {
    criar('src/utils/soma.ts', 'feat: soma\n\nRevisado: abcdef1..abcdef2')

    expect(alcance().texto).toContain('- src/utils/soma.ts')
  })

  it('avisa da mudança sem commit em vez de dizer só que não há nada', () => {
    repo.gravar('src/utils/soma.ts', 'export const a = 1\n')

    expect(alcance().texto).toContain('Aviso: sem commit, fora desta auditoria: src/utils/soma.ts')
    expect(alcance().texto).toContain('Nada para ler')
  })

  it('recusa branch que não existe e argumento a mais', () => {
    expect(alcance('sumiu').erro).toContain('não existe')
    expect(alcance('dev', 'tudo').erro).toContain('Uso:')
  })
})

describe('alcance.mjs producao', () => {
  /** Põe na main uma spec entregue: daí em diante, não é mais o primeiro lançamento. */
  const publicar = (): void => {
    criar('doc/specs/concluidas/901-x/spec.md', 'docs: spec entregue')
    repo.git('switch', '-q', 'main')
    repo.git('merge', '-q', 'dev')
    repo.git('switch', '-q', 'dev')
  }

  it('só roda na dev', () => {
    repo.git('switch', '-q', 'main')

    expect(alcance('producao').codigo).toBe(1)
    expect(alcance('producao').erro).toContain('git switch dev')
  })

  it('no primeiro lançamento lista tudo o que é sensível, mesmo sem mudança', () => {
    criar('src/app/api/pedidos/route.ts', 'feat: rota')
    repo.git('switch', '-q', 'main')
    repo.git('merge', '-q', 'dev')
    repo.git('switch', '-q', 'dev')

    const { texto } = alcance('producao')

    expect(texto).toContain('primeiro lançamento')
    expect(texto).toContain('rota:\n- src/app/api/pedidos/route.ts')
  })

  it('depois dele, não abre nada quando só mudou tela', () => {
    criar('src/app/api/pedidos/route.ts', 'feat: rota')
    publicar()
    criar('src/features/pedidos/Pedidos/index.tsx', 'feat: tela')

    expect(alcance('producao').texto).toContain('nenhum arquivo sensível mudou')
    expect(alcance('producao', 'tudo').texto).toContain('- src/app/api/pedidos/route.ts')
  })

  it('separa por tipo o que mudou, com página e pacote novos', () => {
    publicar()
    repo.gravar('src/app/(app)/conta/page.tsx', 'export default 1\n')
    repo.gravar('src/app/api/webhook/route.ts', 'export const a = 1\n')
    repo.gravar('src/services/pagamento/pagamento.api.ts', 'export const a = 1\n')
    repo.gravar('src/features/pedidos/acao.ts', "'use server'\n")
    repo.gravar('src/proxy.test.ts', 'export const a = 1\n')
    repo.gravar('package.json', '{"dependencies":{"next":"2.0.0","stripe":"1.0.0"}}\n')
    repo.commit('feat: compra')

    const { texto } = alcance('producao')

    expect(texto).toContain('- src/app/(app)/conta/page.tsx')
    expect(texto).toContain('- src/app/api/webhook/route.ts')
    expect(texto).toContain('- src/features/pedidos/acao.ts')
    expect(texto).toContain('pagamento:\n- src/services/pagamento/pagamento.api.ts')
    expect(texto).toMatch(/pacote novo:\n- stripe\n$/)
    expect(texto).not.toContain('proxy.test.ts')
  })

  it('pega a proteção que a mudança tirou', () => {
    criar('src/utils/chave.ts', 'feat: chave', "import 'server-only'\n")
    publicar()
    criar('src/utils/chave.ts', 'refactor: chave', 'export const a = 1\n')

    expect(alcance('producao').texto).toContain('servidor:\n- src/utils/chave.ts')
  })
})
