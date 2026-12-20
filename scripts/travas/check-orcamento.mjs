// Orçamento de contexto. Direto no terminal, imprime a tabela: o maior de cada grupo e o que estourou.
import { executar, lerTravas } from './nucleo.mjs'
import { estouradas, medir } from './orcamento.mjs'

const GRUPOS = /** @type {const} */ ([
  ['CLAUDE.md (linhas)', /CLAUDE\.md/],
  ['maior description (caracteres)', /\(descrição\)$/],
  ['maior SKILL.md (linhas)', /SKILL\.md \(linhas\)$/],
  ['maior agente (linhas)', /agents\/.*\(linhas\)$/],
  ['maior referência (linhas)', /references\/.*\(linhas\)$/],
  ['PROGRESS.md (linhas)', /^PROGRESS/],
  ['contexto fixo (tokens)', /^contexto fixo/],
  ['servidores MCP sem aprovação', /^servidores MCP/],
])

/** @type {import('./tipos').Conferir} */
export function conferir({ raiz }, travas) {
  return estouradas(medir(raiz, travas.orcamento)).map(({ item, atual, limite }) => ({
    oQue: `${item} tem ${atual}; o limite é ${limite}.`,
    porQue: 'contexto que cresce sem controle encarece toda sessão.',
    faca: '/contexto, que acha o lugar mais barato para o texto.',
  }))
}

if (process.argv[1]?.endsWith('check-orcamento.mjs')) {
  const raiz = process.cwd()
  const medidas = medir(raiz, lerTravas(raiz).orcamento)
  console.log('| Item | Atual | Limite |\n| --- | --- | --- |')
  for (const [nome, padrao] of GRUPOS) {
    const maior = medidas
      .filter(({ item }) => padrao.test(item))
      .sort((a, b) => b.atual - a.atual)[0]
    if (maior) console.log(`| ${nome} | ${maior.atual} | ${maior.limite} |`)
  }
}

executar(import.meta.url, conferir)
