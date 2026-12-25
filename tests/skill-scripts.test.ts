// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { criarRepo, type Repo, type Saida } from './apoio'

const SCRIPTS = '.claude/skills/implementar/scripts'
const PNG = 'doc/produto/design/telas/01-lista.png'

let repo: Repo

// Specs 9xx: o repositório temporário traz as do projeto, que começam em 001.

const spec = (status: string, telas: string): string => `---
numero: 901
nome: pedidos
status: ${status}
---

# 901. Pedidos

## Comportamento

A lista mostra RN01.
${telas}
## Critérios de aceite

- [ ] CA1. Um
- [ ] CA2. Dois
- [ ] CA3. Três

## Histórico

- 2026-01-01: segredo do histórico
`
const TELAS = `\n## Telas de referência\n\n/pedidos: \`${PNG}\`\n`
const PLANO = `# Plano 901. Pedidos

**Arquitetura:** o service soma.

## Tarefas

### Tarefa 1: dado

- [x] Feita
- **Cobre:** CA1 a CA2

### Tarefa 2: tela

- [ ] Feita
- **Cobre:** CA3 · RN02
- **Design:** \`${PNG}\`

## Riscos

Nenhum.
`

const PLANO_FEITO = PLANO.replace('[ ]', '[x]')
const TECNICA = `---
numero: 920
nome: tecnica
status: aprovada
---

# 920. Técnica

## Comportamento

Nada muda para a pessoa.

## Regras de negócio

Nenhuma

## Dados

Nenhum

## Telas de referência

Nenhuma tela
`

const bloco = (...args: string[]): Saida => repo.node(`${SCRIPTS}/bloco.mjs`, args)
const marcar = (...args: string[]): Saida => repo.node(`${SCRIPTS}/marcar-status.mjs`, args)
const situacao = (): { pendentes: string[]; problemas: string[] } =>
  JSON.parse(bloco('901').texto) as { pendentes: string[]; problemas: string[] }

beforeAll(() => {
  repo = criarRepo()
  repo.gravar(PNG, 'imagem')
  repo.gravar(
    'doc/produto/produto.md',
    '# P\n\n- **RN01.** Soma tudo,\n  sem desconto.\n- **RN02.** Mostra dez.\n- **RN03.** Outra.\n',
  )
  repo.gravar('doc/specs/901-pedidos/spec.md', spec('aprovada', TELAS))
  repo.gravar('doc/specs/901-pedidos/plano.md', PLANO)
})

afterAll(() => repo.apagar())

describe('bloco.mjs', () => {
  it('monta o pacote só com a tarefa pedida, a spec e as regras citadas', () => {
    const { texto } = bloco('901', '2')

    expect(texto).toContain('### Tarefa 2: tela')
    expect(texto).not.toContain('### Tarefa 1')
    expect(texto).toContain('CA3. Três')
    expect(texto).toContain('Soma tudo,\n  sem desconto.')
    expect(texto).toContain('RN02.** Mostra dez')
    expect(texto).not.toContain('RN03')
    expect(texto).not.toContain('segredo do histórico')
  })

  it('não repete a spec quando o plano antigo já a copia', () => {
    const antigo = PLANO.replace(
      '## Tarefas',
      '## Restrições copiadas da spec\n\nCopiado.\n\n## Tarefas',
    )
    repo.gravar('doc/specs/901-pedidos/plano.md', antigo)

    expect(bloco('901', '2').texto).not.toContain('===== SPEC')

    repo.gravar('doc/specs/901-pedidos/plano.md', PLANO)
  })

  it('aponta critério sem tarefa, imagem que não existe e plano grande demais', () => {
    expect(situacao().problemas).toEqual([])

    const ruim = PLANO.replace('CA3 · RN02', 'RN02').replace('01-lista.png', '99-some.png')
    repo.gravar('doc/specs/901-pedidos/plano.md', `${ruim}${'x'.repeat(12_000)}`)
    const problemas = situacao().problemas.join('\n')

    expect(problemas).toContain('sem tarefa: CA3')
    expect(problemas).toContain('99-some.png, que não existe')
    expect(problemas).toContain('o limite é 12000')

    repo.gravar('doc/specs/901-pedidos/plano.md', PLANO)
  })

  it('aponta o foco de revisão que ficou como no modelo', () => {
    const modelo = readFileSync(join(repo.pasta, 'doc/specs/_modelo/plano.md'), 'utf8')
    const foco = /## Foco de revisão[\s\S]*?(?=\n## Tarefas)/.exec(modelo)?.[0] ?? 'sem a seção'
    const com = (secao: string): string => PLANO.replace('## Tarefas', `${secao}\n\n## Tarefas`)

    repo.gravar('doc/specs/901-pedidos/plano.md', com(foco))
    expect(situacao().problemas).toEqual(['"Foco de revisão" vazio'])

    repo.gravar('doc/specs/901-pedidos/plano.md', com(`${foco}\n| clique duplo | \`grava uma\` |`))
    expect(situacao().problemas).toEqual([])

    repo.gravar('doc/specs/901-pedidos/plano.md', PLANO)
  })

  it('marca a tarefa feita, e o /retomar diz o comando para continuar', () => {
    const resumo = (): string => repo.node('.claude/skills/retomar/scripts/resumo.mjs').texto

    expect(situacao().pendentes).toEqual(['2. tela'])
    expect(resumo()).toContain('spec 901, 1 de 2 tarefas feitas; próxima: 2. tela')
    expect(resumo()).toContain('/implementar 901')

    expect(bloco('901', '--feita', '2').codigo).toBe(0)

    expect(situacao().pendentes).toEqual([])
    expect(resumo()).toContain('falta conferir e revisar')
  })
})

describe('grupos de tarefas do bloco.mjs', () => {
  const tarefa = (n: number, campos: string, feita = ' '): string =>
    `### Tarefa ${n}: t${n}\n\n- [${feita}] Feita\n${campos}\n`
  const grupos = (...tarefas: string[]): string[] => {
    repo.gravar(
      'doc/specs/901-pedidos/plano.md',
      `# Plano\n\n## Tarefas\n\n${tarefas.join('\n')}\n## Riscos\n\nNenhum.\n`,
    )
    return (JSON.parse(bloco('901').texto) as { grupos: string[] }).grupos
  }
  const arquivos = (total: number, letra: string): string =>
    Array.from({ length: total }, (_, i) => `\`src/utils/${letra}${i}.ts\``).join(', ')
  const pequena = (letra: string, cobre = 'CA1'): string =>
    `- **Cobre:** ${cobre}\n- **Cria:** ${arquivos(2, letra)} · **Altera:** \`src/env.ts\``

  afterAll(() => repo.gravar('doc/specs/901-pedidos/plano.md', PLANO))

  it('junta de duas em duas as pequenas e seguidas', () => {
    expect(
      grupos(tarefa(1, pequena('a')), tarefa(2, pequena('b')), tarefa(3, pequena('c'))),
    ).toEqual(['1 2', '3'])
  })

  it('conta só as pendentes, e não junta as que não são seguidas', () => {
    expect(
      grupos(tarefa(1, pequena('a')), tarefa(2, pequena('b'), 'x'), tarefa(3, pequena('c'))),
    ).toEqual(['1', '3'])
  })

  it('para em 10 arquivos e em 6 critérios, sem contar teste', () => {
    const com = (total: number): string =>
      `- **Cobre:** CA1\n- **Cria:** ${arquivos(total, 'x')}, \`src/utils/x0.test.ts\``

    expect(grupos(tarefa(1, pequena('a')), tarefa(2, com(7)))).toEqual(['1 2'])
    expect(grupos(tarefa(1, pequena('a')), tarefa(2, com(8)))).toEqual(['1', '2'])
    expect(grupos(tarefa(1, pequena('a')), tarefa(2, pequena('b', 'CA2 a CA6')))).toEqual(['1 2'])
    expect(grupos(tarefa(1, pequena('a')), tarefa(2, pequena('b', 'CA2 a CA7')))).toEqual([
      '1',
      '2',
    ])
  })

  it('não junta tarefa sem lista de arquivos', () => {
    expect(grupos(tarefa(1, '- **Cobre:** CA1'), tarefa(2, pequena('b')))).toEqual(['1', '2'])
  })
  // modulo:supabase

  it('não junta banco com tela', () => {
    const banco = '- **Cobre:** CA1\n- **Cria:** `supabase/migrations/1_x.sql`'
    const tela = `${pequena('b')}\n- **Design:** \`${PNG}\``

    expect(grupos(tarefa(1, banco), tarefa(2, tela))).toEqual(['1', '2'])
    expect(grupos(tarefa(1, banco), tarefa(2, pequena('b')))).toEqual(['1 2'])
  })
  // /modulo:supabase
})

describe('marcar-status.mjs', () => {
  const tentar = (telas: string): Saida => {
    repo.gravar('doc/specs/902-tela/spec.md', spec('rascunho', telas))
    return marcar('902', 'aprovada')
  }

  it('recusa aprovar spec de tela sem design', () => {
    expect(tentar('').erro).toContain('não tem a seção')
    expect(tentar('\n## Telas de referência\n\n[PREENCHER]\n').erro).toContain('por preencher')
    expect(tentar('\n## Telas de referência\n\n/pedidos\n').erro).toContain('nenhuma imagem')
    expect(tentar(TELAS.replace('01-lista', '99-some')).erro).toContain('não está em')
  })

  it('recusa a seção como vem do modelo', () => {
    const modelo = readFileSync(join(repo.pasta, 'doc/specs/_modelo/spec.md'), 'utf8')
    repo.gravar('doc/specs/903-modelo/spec.md', modelo)

    expect(marcar('903', 'aprovada').codigo).toBe(1)
  })

  it('aprova com a imagem, com [SEM DESIGN] ou sem tela', () => {
    expect(tentar(TELAS).codigo).toBe(0)
    expect(tentar('\n## Telas de referência\n\n[SEM DESIGN] O dono pediu neutra.\n').codigo).toBe(0)
    expect(tentar('\n## Telas de referência\n\nNenhuma tela.\n').codigo).toBe(0)
  })
})

describe('orçamento do plano', () => {
  const PLANO_901 = 'doc/specs/901-pedidos/plano.md'
  const trava = (tool_name: string, tool_input: Record<string, string>): Saida =>
    repo.node('.claude/hooks/travas-arquivos.mjs', [], {
      tool_name,
      tool_input: { file_path: join(repo.pasta, PLANO_901), ...tool_input },
    })

  it('recusa gravar o plano acima do limite, antes de gravar', () => {
    const gravar = (tamanho: number): Saida => trava('Write', { content: 'x'.repeat(tamanho) })

    expect(gravar(12_001).codigo).toBe(2)
    expect(gravar(12_001).erro).toContain('o limite é 12000')
    expect(gravar(12_000).codigo).toBe(0)
  })

  it('deixa cortar um plano antigo maior que o limite, mas não aumentar', () => {
    repo.gravar(PLANO_901, `${PLANO}${'y'.repeat(13_000)}`)
    const editar = (velho: string, novo: string): Saida =>
      trava('Edit', { old_string: velho, new_string: novo })

    expect(editar('yyyy', 'y').codigo).toBe(0)
    expect(editar('Nenhum.', 'Nenhum, e mais um risco.').codigo).toBe(2)

    repo.gravar(PLANO_901, PLANO)
  })
})

describe('pacote.mjs', () => {
  it('traz a spec, as regras e os arquivos do projeto sem os óbvios', () => {
    repo.gravar('src/features/pedidos/Pedidos/index.tsx', 'x')
    repo.gravar('src/features/pedidos/Pedidos/index.test.tsx', 'x')
    repo.gravar('src/features/pedidos/Pedidos/_hooks/useTotal.ts', 'x')
    repo.commit('chore: base')

    const { codigo, texto } = repo.node('.claude/skills/plano/scripts/pacote.mjs', ['901'])

    expect(codigo).toBe(0)
    expect(texto).toContain('CA3. Três')
    expect(texto).toContain('RN01.** Soma tudo')
    expect(texto).toContain('# Falhas que mais escapam')
    expect(texto).not.toContain('segredo do histórico')
    expect(texto).toContain('src/features/pedidos/Pedidos/\n')
    expect(texto).toContain('src/features/pedidos/Pedidos/_hooks/: useTotal.ts')
    expect(texto).not.toContain('index.test.tsx')
  })
})

describe('ajustes.mjs', () => {
  const AJUSTES = 'doc/specs/904-ajustes/ajustes.md'
  const ajustes = (...args: string[]): Saida =>
    repo.node('.claude/skills/ajustes/scripts/ajustes.mjs', ['904', ...args])
  const estado = (): { pendente: null | number; problemas: string[] } =>
    JSON.parse(ajustes().texto) as { pendente: null | number; problemas: string[] }
  const rodada = (itens: string[]): void =>
    repo.gravar(
      AJUSTES,
      `# Ajustes da spec 904\n\n## Rodada 1: 2026-01-02\n\n- [ ] Feita\n\n${itens.join('\n')}\n`,
    )

  beforeAll(() => {
    repo.commit('chore: antes da spec')
    repo.gravar('doc/specs/904-ajustes/spec.md', spec('concluída', TELAS))
    repo.gravar('doc/specs/904-ajustes/plano.md', PLANO)
    repo.commit('docs(specs): plano 904')
    repo.gravar('src/features/pedidos/Pedidos/_hooks/usePedido.ts', 'x')
    repo.commit('feat: pedidos')
  })

  it('abre a rodada e aponta o que falta preencher', () => {
    expect(estado().pendente).toBeNull()
    expect(ajustes('nova').codigo).toBe(0)

    expect(estado().pendente).toBe(1)
    expect(estado().problemas.join()).toContain('por preencher')
    expect(ajustes('nova').erro).toContain('ainda não foi feita')
  })

  it('recusa mais de 5 itens e imagem que não existe', () => {
    rodada(['1. a', '2. b', '3. c', '4. d', '5. e', '6. f'])
    expect(estado().problemas.join()).toContain('o limite é 5')

    rodada(['1. **Selo:** maior · Design: `doc/produto/design/telas/99-some.png`'])
    expect(estado().problemas.join()).toContain('99-some.png, que não existe')
    expect(ajustes('pacote', '1').codigo).toBe(1)
  })

  it('monta o pacote com a spec, a rodada e os arquivos que a spec mudou', () => {
    rodada([
      `1. **Selo:** maior · Design: \`${PNG}\``,
      '2. **Rodapé:** os dois, a partir de `R$` 30',
    ])
    expect(estado().problemas).toEqual([])

    const { texto } = ajustes('pacote', '1')

    expect(texto).toContain('CA3. Três')
    expect(texto).not.toContain('segredo do histórico')
    expect(texto).toContain('src/features/pedidos/Pedidos/_hooks/usePedido.ts')
    expect(texto).toContain('2. **Rodapé:** os dois')
  })

  it('o /retomar aponta a rodada aberta, e --feita a fecha', () => {
    const resumo = (): string => repo.node('.claude/skills/retomar/scripts/resumo.mjs').texto

    expect(resumo()).toContain('ajustes da spec 904')
    expect(resumo()).toContain('/ajustes 904')

    expect(ajustes('--feita', '1').codigo).toBe(0)

    expect(estado().pendente).toBeNull()
    expect(readFileSync(join(repo.pasta, AJUSTES), 'utf8')).toContain('a partir de `R$` 30\n')
    expect(resumo()).not.toContain('/ajustes 904')
    expect(ajustes('nova').texto).toContain('Rodada 2')
  })
})

describe('specs concluídas', () => {
  const existe = (rel: string): boolean => existsSync(join(repo.pasta, rel))
  const novaSpec = (...args: string[]): Saida =>
    repo.node('.claude/skills/briefing/scripts/nova-spec.mjs', args)
  const estado = (): { proximoNumero: string; specs: { spec: string; status: string }[] } =>
    JSON.parse(repo.node('.claude/skills/briefing/scripts/estado.mjs').texto) as {
      proximoNumero: string
      specs: { spec: string; status: string }[]
    }

  it('o /ajustes acha os arquivos da concluída, sem os das outras specs', () => {
    repo.gravar('doc/specs/906-ajustada/spec.md', spec('aprovada', TELAS))
    repo.commit('docs(specs): spec 906')
    repo.gravar('src/features/anterior/index.ts', 'x')
    repo.commit('feat: spec que veio antes na fila')
    repo.gravar('doc/specs/906-ajustada/plano.md', PLANO_FEITO)
    repo.commit('docs(specs): plano 906')
    repo.gravar('src/features/ajustada/index.ts', 'x')
    repo.commit('feat: tarefa da 906')
    expect(marcar('906', 'concluída').codigo).toBe(0)
    repo.commit('chore: fecha a 906')
    repo.gravar('src/features/seguinte/index.ts', 'x')
    repo.commit('feat: outra spec')
    repo.gravar(
      'doc/specs/concluidas/906-ajustada/ajustes.md',
      '# Ajustes da spec 906\n\n## Rodada 1: 2026-01-02\n\n- [ ] Feita\n\n1. **Selo:** maior\n',
    )

    const { texto } = repo.node('.claude/skills/ajustes/scripts/ajustes.mjs', [
      '906',
      'pacote',
      '1',
    ])

    expect(texto).toContain('src/features/ajustada/index.ts')
    expect(texto).not.toContain('src/features/seguinte/index.ts')
    expect(texto).not.toContain('src/features/anterior/index.ts')
  })

  it('concluir apaga o plano e move a spec, e reabrir traz os dois de volta', () => {
    repo.gravar('doc/specs/905-fim/spec.md', spec('aprovada', TELAS))
    repo.gravar('doc/specs/905-fim/plano.md', PLANO_FEITO)
    repo.commit('docs(specs): spec 905')

    expect(marcar('905', 'concluída').codigo).toBe(0)
    expect(existe('doc/specs/905-fim')).toBe(false)
    expect(
      readFileSync(join(repo.pasta, 'doc/specs/concluidas/905-fim/spec.md'), 'utf8'),
    ).toContain('status: concluída')
    expect(existe('doc/specs/concluidas/905-fim/plano.md')).toBe(false)

    expect(marcar('905', 'rascunho', '--motivo=faltou o vazio').codigo).toBe(0)
    expect(existe('doc/specs/concluidas/905-fim')).toBe(false)
    expect(readFileSync(join(repo.pasta, 'doc/specs/905-fim/spec.md'), 'utf8')).toContain(
      'reaberta. faltou o vazio',
    )
    expect(readFileSync(join(repo.pasta, 'doc/specs/905-fim/plano.md'), 'utf8')).toBe(PLANO_FEITO)
  })

  it('reabrir acha o plano que nasceu e saiu numa branch já mesclada', () => {
    const base = repo.git('branch', '--show-current').trim()
    repo.commit('chore: antes da branch')
    repo.git('switch', '-q', '-c', 'feat/907')
    repo.gravar('doc/specs/907-mesclada/spec.md', spec('aprovada', TELAS))
    repo.gravar('doc/specs/907-mesclada/plano.md', PLANO_FEITO)
    repo.commit('docs(specs): spec 907')
    expect(marcar('907', 'concluída').codigo).toBe(0)
    repo.commit('chore: fecha a 907')
    repo.git('switch', '-q', base)
    repo.git('merge', '-q', '--no-ff', '-m', 'merge', 'feat/907')

    expect(marcar('907', 'rascunho', '--motivo=x').texto).toContain('o plano voltou do git')
    expect(readFileSync(join(repo.pasta, 'doc/specs/907-mesclada/plano.md'), 'utf8')).toBe(
      PLANO_FEITO,
    )
  })

  it('recusa concluir com tarefa por fazer ou arquivo sem commit, e não apaga nada', () => {
    const pasta = 'doc/specs/908-aberta'
    repo.gravar(`${pasta}/spec.md`, spec('aprovada', TELAS))
    repo.gravar(`${pasta}/plano.md`, PLANO)
    repo.commit('docs(specs): spec 908')
    expect(marcar('908', 'concluída').erro).toContain('tarefa por fazer: 2')

    repo.gravar(`${pasta}/plano.md`, PLANO_FEITO)
    expect(marcar('908', 'concluída').erro).toContain('sem commit')

    expect(existe(`${pasta}/plano.md`)).toBe(true)
    expect(readFileSync(join(repo.pasta, pasta, 'spec.md'), 'utf8')).toContain('status: aprovada')
  })

  it('o número da spec nova conta as concluídas, e o nome não se repete', () => {
    repo.gravar('doc/specs/concluidas/909-antiga/spec.md', spec('concluída', TELAS))

    expect(estado().proximoNumero).toBe('910')
    expect(estado().specs).toContainEqual({ spec: '909-antiga', status: 'concluída' })
    expect(novaSpec('antiga', 'Antiga').erro).toContain('antiga')
    expect(novaSpec('outra', 'Outra').texto).toContain('doc/specs/910-outra/spec.md')
  })

  it('o /retomar conta a concluída das duas pastas', () => {
    // 904 está concluída na raiz, escrita à mão; 906 e 909, em concluidas/.
    expect(repo.node('.claude/skills/retomar/scripts/resumo.mjs').texto).toContain('3 concluída')
  })
})

describe('spec técnica', () => {
  const pasta = 'doc/specs/920-tecnica'
  const existe = (rel: string): boolean => existsSync(join(repo.pasta, rel))
  const comecar = (): void => {
    repo.gravar(`${pasta}/spec.md`, TECNICA)
    repo.gravar(`${pasta}/plano.md`, PLANO_FEITO)
    repo.commit('docs(specs): spec 920')
  }

  it('fica quando é do MVP', () => {
    repo.gravar('doc/produto/mvp.md', '| 1 | 920-tecnica | base |\n')
    comecar()

    expect(marcar('920', 'concluída').codigo).toBe(0)
    expect(existe('doc/specs/concluidas/920-tecnica/spec.md')).toBe(true)

    repo.git('rm', '-rqf', 'doc/specs/concluidas/920-tecnica', 'doc/produto/mvp.md')
    repo.commit('chore: limpa')
  })

  it('sai inteira ao concluir, e o número dela não se repete', () => {
    comecar()
    expect(marcar('920', 'concluída').texto).toContain('saiu do repositório')
    repo.commit('refactor: fecha a 920')

    expect(existe(pasta)).toBe(false)
    expect(existe('doc/specs/concluidas/920-tecnica')).toBe(false)
    expect(repo.node('.claude/skills/ajustes/scripts/ajustes.mjs', ['920']).erro).toContain(
      'com /spec',
    )

    const nova = repo.node('.claude/skills/briefing/scripts/nova-spec.mjs', ['depois', 'Depois'])
    expect(nova.texto).toContain('doc/specs/921-depois/spec.md')
    expect(existe('doc/specs/921-depois/plano.md')).toBe(false)
  })

  it('a aprovação avisa que ela sai', () => {
    repo.gravar(`${pasta}/spec.md`, TECNICA.replace('aprovada', 'rascunho'))

    expect(marcar('920', 'aprovada').texto).toContain('sai do repositório ao concluir')
  })
})

describe('nova-adr.mjs', () => {
  const novaAdr = (): Saida => repo.node('.claude/skills/adr/scripts/nova-adr.mjs', ['Usa X'])

  it('recusa no template e cria no produto', () => {
    // Nome ainda marcador, mas não o real: o /configurar troca o real em todo arquivo de texto.
    repo.gravar('.projeto.json', '{"nome":"[MARCADOR]"}\n')
    expect(novaAdr().erro).toContain('doc/template/CHANGELOG.md')

    repo.gravar('.projeto.json', '{"nome":"meu-app"}\n')
    expect(novaAdr().texto).toMatch(/doc\/tecnico\/adr\/\d{4}-usa-x\.md/)
  })
})
