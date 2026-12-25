// @vitest-environment node
import { rmSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import type { Repo, Saida } from './apoio'
import { criarRepo } from './apoio'

const ADR = '# 0001. Usa X\n\n- Status: Aceita\n- Data: 2026-01-01\n\n## Decisão\n\nUsar X.\n'
const SPEC = (status: string): string =>
  `---\nnumero: 001\nstatus: ${status}\n---\n\n# Spec\n\n## Histórico\n\n- criada\n`
const PACOTE = '{\n  "dependencies": {\n    "react": "^19.0.0"\n  }\n}\n'

let repo: Repo

const editar = (rel: string, velho: string, novo: string): Saida =>
  repo.node('.claude/hooks/travas-arquivos.mjs', [], {
    tool_name: 'Edit',
    tool_input: { file_path: join(repo.pasta, rel), old_string: velho, new_string: novo },
  })
const escrever = (rel: string, content: string): Saida =>
  repo.node('.claude/hooks/travas-arquivos.mjs', [], {
    tool_name: 'Write',
    tool_input: { file_path: join(repo.pasta, rel), content },
  })
const rodar = (command: string): Saida =>
  repo.node('.claude/hooks/travas-comandos.mjs', [], {
    tool_name: 'Bash',
    tool_input: { command },
    cwd: repo.pasta,
  })
const skill = (...args: string[]): Saida => repo.node('.claude/scripts/skill-ativa.mjs', args)

const bloqueia = (saida: Saida, trecho: string): void => {
  expect(saida.erro).toContain(trecho)
  expect(saida.codigo).toBe(2)
  expect(saida.erro.trim().split('\n').length).toBeLessThanOrEqual(3)
}
const libera = (saida: Saida): void => {
  expect(saida.erro).toBe('')
  expect(saida.codigo).toBe(0)
}

beforeAll(() => {
  repo = criarRepo()
  repo.gravar('doc/tecnico/adr/0001-usa-x.md', ADR)
  repo.gravar('doc/tecnico/adr/0002-proposta.md', ADR.replace('Aceita', 'Proposta'))
  repo.gravar('doc/tecnico/adr/0004-antiga.md', ADR.replace('Aceita', 'Substituída por 0001'))
  repo.gravar('doc/produto/produto.md', '# Produto\n')
  repo.gravar('doc/specs/001-aprovada/spec.md', SPEC('aprovada'))
  repo.gravar('doc/specs/001-aprovada/plano.md', '# Plano\n')
  repo.gravar('doc/specs/002-rascunho/spec.md', SPEC('rascunho'))
  repo.gravar('package.json', PACOTE)
  repo.gravar('src/utils/data.ts', 'export {}\n')
  // modulo:supabase
  repo.gravar('supabase/migrations/20260101000000_a.sql', 'select 1;\n')
  // /modulo:supabase
  repo.commit('chore: base')
})

afterAll(() => repo.apagar())

beforeEach(() => {
  skill('sai', 'briefing')
  skill('sai', 'contexto')
  skill('sai', 'adr')
})

describe('travas de arquivo', () => {
  it('ADR aceita: só a linha de status muda, para Substituída', () => {
    const adr = 'doc/tecnico/adr/0001-usa-x.md'

    bloqueia(editar(adr, 'Usar X.', 'Usar Y.'), '/adr')
    bloqueia(editar(adr, 'Status: Aceita', 'Status: Proposta'), '/adr')
    libera(editar(adr, 'Status: Aceita', 'Status: Substituída por 0003'))

    const antiga = 'doc/tecnico/adr/0004-antiga.md'
    bloqueia(editar(antiga, 'Usar X.', 'Usar Y.'), '/adr')
    bloqueia(editar(antiga, 'Status: Substituída por 0001', 'Status: Aceita'), '/adr')
    libera(editar('doc/tecnico/adr/0002-proposta.md', 'Usar X.', 'Usar Y.'))
  })

  it('no template, ADR nova é recusada e a que existe pode mudar ou sair', () => {
    // Nome ainda marcador, mas não o real: o /configurar troca o real em todo arquivo de texto.
    repo.gravar('.projeto.json', '{"nome":"[MARCADOR]"}\n')
    try {
      bloqueia(escrever('doc/tecnico/adr/0005-nova.md', ADR), 'doc/template/CHANGELOG.md')
      libera(editar('doc/tecnico/adr/0001-usa-x.md', 'Usar X.', 'Usar Y.'))
      libera(rodar('git rm -q doc/tecnico/adr/0001-usa-x.md'))
    } finally {
      rmSync(join(repo.pasta, '.projeto.json'))
    }
  })

  it('produto.md só muda com a skill briefing ativa', () => {
    bloqueia(escrever('doc/produto/produto.md', '# Outro\n'), '/briefing')
    skill('entra', 'briefing')
    libera(escrever('doc/produto/produto.md', '# Outro\n'))
  })

  it('spec aprovada é congelada, e o status não muda à mão', () => {
    bloqueia(editar('doc/specs/001-aprovada/spec.md', '# Spec', '# Outra'), '/spec reabrir 001')
    bloqueia(
      editar('doc/specs/002-rascunho/spec.md', 'status: rascunho', 'status: aprovada'),
      'marcar-status',
    )
    libera(editar('doc/specs/002-rascunho/spec.md', '# Spec', '# Outra'))
    libera(editar('doc/specs/001-aprovada/plano.md', '# Plano', '# Plano 1'))
  })

  it('arquivo de contexto só muda com /contexto, e a skill adr libera só o travas.json', () => {
    bloqueia(escrever('.claude/CLAUDE.md', 'x'), '/contexto')
    bloqueia(escrever('.mcp.json', '{}'), '/contexto')
    skill('entra', 'adr')
    libera(editar('.claude/travas/travas.json', '"main"', '"main"'))
    bloqueia(escrever('.claude/CLAUDE.md', 'x'), '/contexto')
    skill('entra', 'contexto')
    libera(escrever('.claude/CLAUDE.md', 'x'))
  })

  it('a marca de skill vence depois de 2 horas', () => {
    const passado = Date.now() - 3 * 60 * 60 * 1000
    repo.gravar(
      '.claude/estado/skill-ativa.json',
      JSON.stringify([{ nome: 'contexto', desde: passado }]),
    )

    bloqueia(escrever('.claude/CLAUDE.md', 'x'), '/contexto')
  })

  it('dependência não entra por edição do package.json', () => {
    bloqueia(
      editar('package.json', '"react": "^19.0.0"', '"react": "^19.0.0", "zod": "^4.0.0"'),
      '/dependencia',
    )
    libera(
      editar(
        'package.json',
        '{\n  "dependencies"',
        '{\n  "scripts": { "x": "y" },\n  "dependencies"',
      ),
    )
  })

  it('pasta nova em src/ só no desenho', () => {
    bloqueia(escrever('src/helpers/data.ts', 'export {}'), '/adr')
    bloqueia(escrever('src/features/pedidos/lista/index.tsx', 'export {}'), '/adr')
    libera(escrever('src/features/pedidos/Lista/_components/Linha/index.tsx', 'export {}'))
    libera(escrever('src/app/(painel)/pedidos/[id]/page.tsx', 'export {}'))
    libera(escrever('src/services/orders/orders.api.ts', 'export {}'))
  })

  it('segredo não ganha nome público nem vai para o navegador', () => {
    bloqueia(escrever('src/env.ts', 'process.env.NEXT_PUBLIC_API_SECRET'), 'env.server.ts')
    bloqueia(
      escrever(
        'src/components/Painel/index.tsx',
        "'use client'\nimport { getServerEnv } from '@/env.server'\n",
      ),
      'use client',
    )
    bloqueia(escrever('src/services/orders/orders.mail.server.ts', 'export {}'), 'server-only')
    libera(escrever('src/env.ts', 'process.env.NEXT_PUBLIC_API_URL'))
    libera(
      escrever('src/components/Painel/index.tsx', "import { getServerEnv } from '@/env.server'\n"),
    )
  })

  it('arquivo fora do projeto não é assunto das travas', () => {
    libera(
      repo.node('.claude/hooks/travas-arquivos.mjs', [], {
        tool_name: 'Write',
        tool_input: { file_path: '/tmp/.claude/CLAUDE.md', content: 'x' },
      }),
    )
  })
  // modulo:supabase

  it('migration que já está num commit não muda; a nova passa', () => {
    bloqueia(
      editar('supabase/migrations/20260101000000_a.sql', 'select 1', 'select 2'),
      '/nova-migration',
    )
    libera(escrever('supabase/migrations/20260102000000_b.sql', 'select 2;'))
  })
  // /modulo:supabase
})

describe('travas de comando', () => {
  it('git push e rm -rf são sempre bloqueados, em qualquer disfarce', () => {
    for (const comando of [
      'git push',
      'git -C . push origin dev',
      'pnpm test && git push',
      'rtk git push',
      'bash -c "git push"',
      'echo $(git push)',
    ]) {
      bloqueia(rodar(comando), 'git push')
    }
    for (const comando of [
      'rm -rf dist',
      'rm -fr dist',
      'rm -r -f dist',
      'cd src; rm --recursive --force x',
    ]) {
      bloqueia(rodar(comando), 'rm -rf')
    }
    libera(rodar('rm dist/a.txt'))
    libera(rodar('echo "git push depois"; git status'))
    libera(rodar('echo "use git push" # rm -rf x'))
  })

  it('commit direto na main e na dev é bloqueado; em branch de trabalho passa', () => {
    bloqueia(rodar('git commit -m "feat: x"'), 'commit direto na main')
    bloqueia(rodar('git switch -c dev && git commit -m "feat: x"'), 'commit direto na dev')
    libera(rodar('git switch -c feat/x && git commit -m "feat: x"'))

    repo.git('switch', '-q', '-c', 'feat/y')
    libera(rodar('git commit -m "feat: x"'))
    repo.git('switch', '-q', 'main')
  })

  it('o primeiro commit do repositório passa na main', () => {
    const novo = criarRepo()
    const saida = novo.node('.claude/hooks/travas-comandos.mjs', [], {
      tool_input: { command: 'git commit -m "chore: cria o projeto"' },
      cwd: novo.pasta,
    })
    novo.apagar()

    libera(saida)
  })

  it('não deixa pular os hooks, e não confunde -n dentro da mensagem', () => {
    repo.git('switch', '-q', 'feat/y')
    for (const comando of [
      'git commit --no-verify -m "x"',
      'git commit -n -m "x"',
      'git commit -anm "x"',
      'HUSKY=0 git commit -m "x"',
      'export HUSKY=0; git commit -m "x"',
      'git -c core.hooksPath=/dev/null commit -m "x"',
    ]) {
      bloqueia(rodar(comando), 'pular as verificações')
    }
    libera(rodar('git commit -m "docs: explica o -n e o --no-verify"'))
    libera(rodar('git commit -am "fix: -n"'))
    libera(
      rodar(
        'git commit -m "$(cat <<\'EOF\'\nfeat: x\n\nnunca use git push --no-verify -n\nEOF\n)"',
      ),
    )
    repo.git('switch', '-q', 'main')
  })

  it('pacote novo só por /dependencia', () => {
    for (const comando of [
      'pnpm add zod',
      'pnpm add -D zod',
      'pnpm install zod',
      'npm i zod',
      'npm install',
      'yarn add zod',
    ]) {
      bloqueia(rodar(comando), '/dependencia')
    }
    libera(rodar('pnpm install'))
    libera(rodar('pnpm install --frozen-lockfile'))
    libera(rodar('pnpm test src/utils'))
  })

  it('git mv de pasta confere cada arquivo no lugar em que vai ficar', () => {
    repo.gravar('src/features/x/_components/Selo/index.tsx', 'export {}')

    libera(rodar('git mv src/features/x/_components/Selo src/components/Selo'))
    bloqueia(rodar('git mv src/features/x/_components/Selo src/helpers/Selo'), '/adr')
  })

  it('escrita por terminal segue as travas de arquivo', () => {
    bloqueia(rodar('echo x > .claude/CLAUDE.md'), '/contexto')
    bloqueia(rodar('echo x | tee -a doc/produto/produto.md'), '/briefing')
    bloqueia(rodar("sed -i '' 's/X/Y/' doc/tecnico/adr/0001-usa-x.md"), '/adr')
    bloqueia(rodar('cp a.md doc/specs/001-aprovada/spec.md'), '/spec reabrir 001')
    bloqueia(rodar('cd .claude && mv CLAUDE.md x.md'), '/contexto')
    bloqueia(rodar('echo "[]" > .claude/estado/skill-ativa.json'), '/contexto')
    libera(rodar('pnpm lint > /tmp/saida.txt 2>&1'))
    libera(rodar('cat .claude/CLAUDE.md 2>/dev/null'))
    libera(rodar('node -e "1 > 0"'))
  })
  // modulo:supabase

  it('o banco de produção não é mexido pela IA', () => {
    bloqueia(rodar('pnpm exec supabase db push'), 'supabase db push')
    bloqueia(rodar('supabase db reset --linked'), '--linked')
    libera(rodar('pnpm exec supabase db reset'))
    bloqueia(rodar('echo x >> supabase/migrations/20260101000000_a.sql'), '/nova-migration')
  })
  // /modulo:supabase
})

describe('outros hooks', () => {
  it('contexto-inicial resume o PROGRESS.md em até 6 linhas', () => {
    repo.gravar(
      'PROGRESS.md',
      '# PROGRESS\n\n- Fase: MVP\n- Spec em andamento: 002\n- Próximo passo: /implementar mvp\n- Bloqueio: nenhum\n\n## Últimas entregas\n\n- 2026-01-02: spec 001\n- 2026-01-01: briefing\n',
    )
    const { texto, codigo } = repo.node('.claude/hooks/contexto-inicial.mjs', [], {})

    expect(codigo).toBe(0)
    expect(texto.trim().split('\n').length).toBeLessThanOrEqual(6)
    expect(texto).toContain('Próximo passo: /implementar mvp')
    expect(texto).toContain('Última entrega: 2026-01-02: spec 001')
  })

  it('orcamento-pos-edicao acusa o arquivo de contexto que estourou', () => {
    const medir = (rel: string): Saida =>
      repo.node('.claude/hooks/orcamento-pos-edicao.mjs', [], {
        tool_input: { file_path: join(repo.pasta, rel) },
      })
    const bom = 'PROGRESS.md'

    expect(medir(bom).codigo).toBe(0)
    repo.gravar(bom, `${'- linha\n'.repeat(80)}`)
    expect(medir(bom).codigo).toBe(2)
    expect(medir(bom).erro).toContain('PROGRESS.md')
    expect(medir('src/utils/data.ts').codigo).toBe(0)
    repo.gravar(bom, '# PROGRESS\n')
  })

  it('eslint-pos-edicao devolve o erro do arquivo editado', () => {
    for (const item of ['node_modules', 'eslint.config.mjs', 'tsconfig.json']) {
      symlinkSync(join(process.cwd(), item), join(repo.pasta, item))
    }
    const conferir = (rel: string): Saida =>
      repo.node('.claude/hooks/eslint-pos-edicao.mjs', [], {
        tool_input: { file_path: join(repo.pasta, rel) },
      })
    repo.gravar('src/utils/ruim.ts', 'export const x: any = 1\n')

    expect(conferir('src/utils/ruim.ts').codigo).toBe(2)
    expect(conferir('src/utils/ruim.ts').erro).toContain('no-explicit-any')
    expect(conferir('src/utils/data.ts').codigo).toBe(0)
  }, 30_000)

  it('verifica-antes-de-parar não segura duas vezes seguidas', () => {
    const saida = repo.node('.claude/hooks/verifica-antes-de-parar.mjs', [], {
      stop_hook_active: true,
    })

    libera(saida)
  })
})

describe('parada depois de fechar a spec', () => {
  const fechar = (command: string, sessao = 's1'): Saida =>
    repo.node('.claude/hooks/fechou-spec.mjs', [], {
      session_id: sessao,
      tool_name: 'Bash',
      tool_input: { command },
    })
  const agente = (sessao: string): Saida =>
    repo.node('.claude/hooks/parada.mjs', [], {
      hook_event_name: 'PreToolUse',
      session_id: sessao,
      tool_name: 'Agent',
      tool_input: { description: 'Etapa 1' },
    })
  const pedir = (sessao: string): Saida =>
    repo.node('.claude/hooks/parada.mjs', [], {
      hook_event_name: 'UserPromptSubmit',
      session_id: sessao,
      prompt: 'ajusta o rodapé',
    })

  it('só marca quando a spec ou a rodada fecha', () => {
    fechar('node .claude/skills/implementar/scripts/marcar-status.mjs 001 aprovada')
    libera(agente('s1'))

    fechar('node .claude/skills/implementar/scripts/marcar-status.mjs 001 concluída')
    bloqueia(agente('s1'), '/ajustes 001')
  })

  it('manda para o /spec quando a spec técnica já saiu do repositório', () => {
    fechar('node .claude/skills/implementar/scripts/marcar-status.mjs 777 concluída', 's7')

    bloqueia(agente('s7'), '/clear e depois /spec <o que mudar>')
  })

  it('recusa agente e avisa o pedido só na sessão que fechou', () => {
    fechar('node .claude/skills/ajustes/scripts/ajustes.mjs 002 --feita 1')

    bloqueia(agente('s1'), 'fechar a spec 002')
    expect(pedir('s1').codigo).toBe(0)
    expect(JSON.parse(pedir('s1').texto)).toEqual({
      systemMessage: expect.stringContaining('/clear e depois /ajustes 002'),
    })

    libera(agente('s2'))
    expect(pedir('s2').texto).toBe('')
  })
})
