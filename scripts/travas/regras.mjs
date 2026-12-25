// As regras das travas, sem tocar em disco nem em git. Os hooks e os scripts check-* usam estas
// mesmas funções, então a regra é uma só nas três camadas.
import { findSecretPublicNames, findSecretValues } from './segredos.mjs'

/** @typedef {import('./nucleo.mjs').Bloqueio} Bloqueio */

const ADR = /\/(?!0000-)\d{4}-[^/]+\.md$/
const ehTeste = (/** @type {string} */ rel) => /\.(test|spec)\.[a-z]+$/.test(rel)

/** Estado do projeto: nome e módulos ligados. */
export const PROJETO = '.projeto.json'
/** Histórico de versões do template. No template, é o registro que faz o papel da ADR. */
export const CHANGELOG = 'doc/template/CHANGELOG.md'

/**
 * O repositório ainda é o template: o nome em `.projeto.json` continua um marcador entre colchetes.
 * Não compara com o texto do marcador porque o /configurar o troca em todo arquivo de texto.
 * @param {string | null} textoProjeto
 */
export function ehTemplate(textoProjeto) {
  try {
    return /^\[.+\]$/.test(String(JSON.parse(textoProjeto ?? '').nome ?? ''))
  } catch {
    return false
  }
}

/**
 * A versão do template em que o projeto está, de `.projeto.json`. `null` quando não há.
 * @param {string | null} textoProjeto
 * @returns {string | null}
 */
export function versaoDoTemplate(textoProjeto) {
  try {
    const versao = JSON.parse(textoProjeto ?? '').template?.versao
    return typeof versao === 'string' ? versao : null
  } catch {
    return null
  }
}

/**
 * Endereço de repositório comparável: sem protocolo, usuário, `.git` e barra final, em minúsculas.
 * `dono/repo` vira `github.com/dono/repo`. Caminho local fica como está.
 * @param {string} endereco
 */
export function enderecoGit(endereco) {
  const limpo = endereco
    .trim()
    .replace(/^[a-z+]+:\/\//i, '')
    .replace(/^[^@/]+@/, '')
    .replace(/^([^/:]+):(?!\/)/, '$1/')
    .replace(/\/+$/, '')
    .replace(/\.git$/i, '')
  if (/^[\w.-]+\/[\w.-]+$/.test(limpo)) return `github.com/${limpo}`.toLowerCase()
  return limpo.startsWith('/') || limpo.startsWith('.') ? limpo : limpo.toLowerCase()
}

/**
 * Onde uma decisão técnica fica registrada: ADR nova no produto, entrada no CHANGELOG no template.
 * No produto, o commit que atualiza o template (muda a versão em `.projeto.json`) já tem registro:
 * o CHANGELOG do template.
 * @param {any} travas
 * @param {import('./nucleo.mjs').Comparacao} comparacao
 */
export function registroDaDecisao(travas, { alterados, antes, depois }) {
  if (travas.template) {
    return {
      tem: alterados.some(({ status, caminho }) => status !== 'D' && caminho === CHANGELOG),
      falta: `entrada em ${CHANGELOG}`,
      faca: `escreva o porquê em "Não lançado", no ${CHANGELOG}, no mesmo commit.`,
    }
  }
  const atualizou =
    alterados.some(({ caminho }) => caminho === PROJETO) &&
    versaoDoTemplate(antes(PROJETO)) !== versaoDoTemplate(depois(PROJETO))
  return {
    tem:
      atualizou ||
      alterados.some(({ status, caminho }) => status === 'A' && ehAdr(travas, caminho)),
    falta: 'ADR nova',
    faca: '/adr <decisão>, e faça o commit dos dois juntos.',
  }
}

/** @returns {Bloqueio} */
export function bloqueioAdrNoTemplate() {
  return {
    oQue: 'criar ADR no template.',
    porQue: 'ADR é decisão do produto; o projeto novo nasce só com o modelo.',
    faca: `registre a decisão do template em "Não lançado", no ${CHANGELOG}.`,
  }
}

/**
 * @param {any} travas
 * @param {string} rel
 */
export function ehAdr(travas, rel) {
  return rel.startsWith(travas.adrs) && ADR.test(`/${rel}`)
}

/** @param {string} texto */
export function statusAdr(texto) {
  return /^- Status:\s*(.+?)\s*$/m.exec(texto)?.[1] ?? ''
}

/** @param {string} texto */
export function statusSpec(texto) {
  return /^---\n[\s\S]*?^status:\s*(.+?)\s*$[\s\S]*?^---$/m.exec(texto)?.[1] ?? ''
}

/** O que a spec técnica escreve em cada seção. Só "Comportamento" aceita texto depois da frase. */
const NADA_MUDA = /** @type {const} */ ([
  ['Comportamento', /^Nada muda para a pessoa(\.|$)/],
  ['Regras de negócio', /^Nenhuma\.?$/],
  ['Dados', /^Nenhum\.?$/],
  ['Telas de referência', /^Nenhuma tela\.?$/],
])

/**
 * Spec técnica: declara que não muda comportamento, regra, dado, permissão nem tela. Ela sai do
 * repositório ao concluir. Seção que falta ou diz outra coisa faz a spec ficar: o erro barato é guardar.
 * @param {string} texto
 */
export function specTecnica(texto) {
  const secoes = new Map(
    texto
      .normalize('NFC')
      .split(/^## /m)
      .slice(1)
      .map((secao) => {
        const [titulo = '', ...linhas] = secao.split('\n')
        return [titulo.trim(), linhas.join('\n').trim()]
      }),
  )
  return NADA_MUDA.every(([titulo, frase]) => frase.test(secoes.get(titulo) ?? ''))
}

/**
 * Edição de ADR: a aceita só pode virar "Substituída por NNNN", e nada mais nela muda.
 * A substituída continua congelada: ela conta por que a regra já foi outra.
 * @param {string | null} antes
 * @param {string | null} depois null quando o arquivo é apagado
 * @returns {Bloqueio | null}
 */
export function conferirAdr(antes, depois) {
  if (antes === null || !/^(Aceita|Substituída por \d{4})$/i.test(statusAdr(antes))) return null
  const jaSubstituida = !/^Aceita$/i.test(statusAdr(antes))
  const semStatus = (/** @type {string} */ texto) => texto.replace(/^- Status:.*$/m, '').trim()
  if (
    depois !== null &&
    semStatus(antes) === semStatus(depois) &&
    (jaSubstituida ? /^Substituída por \d{4}$/ : /^(Aceita|Substituída por \d{4})$/).test(
      statusAdr(depois),
    )
  ) {
    return null
  }
  return {
    oQue: 'editar uma ADR aceita.',
    porQue: 'ela é o registro do que foi decidido; só o status muda, para "Substituída por NNNN".',
    faca: '/adr <nova decisão> cria a nova e marca a antiga.',
  }
}

/**
 * @param {any} travas
 * @param {string} rel
 * @param {string[]} skills
 * @returns {Bloqueio | null}
 */
export function conferirContexto(travas, rel, skills) {
  const { caminhos, porSkill, skills: donas } = travas.contexto
  const dentro = caminhos.some((/** @type {string} */ caminho) =>
    caminho.endsWith('/') ? rel.startsWith(caminho) : rel === caminho,
  )
  if (!dentro || skills.some((skill) => donas.includes(skill))) return null
  if (skills.some((skill) => porSkill[skill]?.includes(rel))) return null
  return {
    oQue: `mudar ${rel}.`,
    porQue: 'é contexto que a IA carrega: cada linha custa tokens em toda sessão.',
    faca: '/contexto <o que mudar>. Se você está nela, confira o passo da skill ativa.',
  }
}

/**
 * @param {any} travas
 * @param {string} rel
 * @param {string[]} skills
 * @returns {Bloqueio | null}
 */
export function conferirProduto(travas, rel, skills) {
  if (!travas.produto.arquivos.includes(rel)) return null
  if (skills.some((skill) => travas.produto.skills.includes(skill))) return null
  return {
    oQue: `mudar ${rel} à mão.`,
    porQue: 'objetivo, regra e escopo mudam com discussão e registro em decisoes.md.',
    faca: '/briefing <ideia>.',
  }
}

/**
 * @param {any} travas
 * @param {string} rel
 * @param {string | null} antes
 * @param {string | null} depois
 * @returns {Bloqueio | null}
 */
export function conferirSpecNaEdicao(travas, rel, antes, depois) {
  if (!new RegExp(travas.specs).test(rel)) return null
  if (antes !== null && statusSpec(antes) !== 'rascunho') {
    return {
      oQue: `editar uma spec ${statusSpec(antes) || 'sem status'}.`,
      porQue: 'o plano e o código foram feitos a partir dela.',
      faca: `/spec reabrir ${/\/(\d{3})-/.exec(rel)?.[1] ?? 'NNN'}.`,
    }
  }
  if (depois !== null && statusSpec(depois) !== 'rascunho') {
    return {
      oQue: 'mudar o status da spec à mão.',
      porQue: 'a aprovação é do dono e fica registrada pelo script.',
      faca: 'node .claude/skills/implementar/scripts/marcar-status.mjs NNN <status>, depois do sim dele.',
    }
  }
  return null
}

/**
 * Dependências que entraram ou mudaram de versão.
 * @param {string | null} antes
 * @param {string | null} depois
 * @returns {string[]}
 */
export function dependenciasNovas(antes, depois) {
  /** @param {string | null} texto @returns {Record<string, string>} */
  const ler = (texto) => {
    try {
      const pacote = JSON.parse(texto ?? '{}')
      return { ...pacote.dependencies, ...pacote.devDependencies }
    } catch {
      return {}
    }
  }
  const velhas = ler(antes)
  return Object.entries(ler(depois))
    .filter(([nome, versao]) => velhas[nome] !== versao)
    .map(([nome]) => nome)
}

/** @param {string} alvo @returns {Bloqueio} */
export function bloqueioDependencia(alvo) {
  return {
    oQue: `adicionar ou trocar dependência (${alvo}).`,
    porQue: 'cada pacote é tamanho, manutenção e risco, e entra com avaliação e ADR.',
    faca: '/dependencia <pacote>.',
  }
}

/**
 * @param {any} travas
 * @param {string} rel arquivo novo
 * @returns {Bloqueio | null}
 */
export function conferirEstrutura(travas, rel) {
  if (!rel.startsWith('src/') || rel.startsWith('src/styled-system/')) return null
  const pasta = rel.slice('src/'.length).split('/').slice(0, -1).join('/')
  const padroes = [...travas.pastasSrc, ...(travas.banco?.pastasSrc ?? [])]
  if (padroes.some((padrao) => new RegExp(padrao).test(pasta))) return null
  return {
    oQue: `criar a pasta src/${pasta}/.`,
    porQue: 'ela não está no desenho de doc/tecnico/estrutura-pastas.md.',
    faca: 'use uma pasta do desenho, ou proponha a nova com /adr.',
  }
}

/**
 * Chave secreta colada em qualquer arquivo, inclusive doc e teste. O .env fica de fora: é o lugar dela, e
 * o commit dele já é recusado.
 * @param {string} rel
 * @param {string | null} depois
 * @returns {Bloqueio | null}
 */
export function conferirChaves(rel, depois) {
  if (depois === null || /^\.env(?!\.example$)/.test(rel)) return null
  if (/(^|\/)pnpm-lock\.yaml$|\.(png|jpe?g|webp|gif|ico|pdf|woff2?)$/.test(rel)) return null
  const achadas = findSecretValues(depois)
  if (achadas.length === 0) return null
  return {
    oQue: `${achadas.map(({ tipo, linha }) => `${tipo} na linha ${linha}`).join(', ')}.`,
    porQue: 'quem lê o repositório usa a chave, e o git guarda o valor mesmo depois de apagado.',
    faca: 'ponha no .env.development.local, leia por src/env.server.ts e, se já saiu daqui, gere outra.',
  }
}

/**
 * @param {string} rel
 * @param {string | null} antes
 * @param {string | null} depois
 * @returns {Bloqueio | null}
 */
export function conferirSegredos(rel, antes, depois) {
  if (depois === null || ehTeste(rel)) return null
  if (!/\.(ts|tsx|js|jsx|mjs|cjs|json|ya?ml)$|^\.env/.test(rel)) return null

  const velhos = findSecretPublicNames(antes ?? '')
  const novos = findSecretPublicNames(depois).filter((nome) => !velhos.includes(nome))
  if (novos.length > 0) {
    return {
      oQue: `variável pública com nome de segredo (${novos.join(', ')}).`,
      porQue: 'tudo que começa com NEXT_PUBLIC_ vai para o navegador de qualquer pessoa.',
      faca: 'tire o prefixo, ponha em src/env.server.ts e use num Route Handler ou Server Action.',
    }
  }
  const doServidor = /(?:from|import)\s*\(?\s*['"][^'"]*(?:@supabase\/server|\.server)['"]/
  if (
    /^(?:\s|\/\/.*|\/\*[\s\S]*?\*\/)*['"]use client['"]/.test(depois) &&
    doServidor.test(depois)
  ) {
    return {
      oQue: 'importar módulo de servidor num arquivo com "use client".',
      porQue: 'o código e os segredos dele iriam para o navegador.',
      faca: 'chame por um Route Handler ou Server Action.',
    }
  }
  if (
    /\.server\.ts$|^src\/@[a-z]+\/server\.ts$/.test(rel) &&
    !/import ['"]server-only['"]/.test(depois)
  ) {
    return {
      oQue: `${rel} sem \`import 'server-only'\`.`,
      porQue: 'é ele que quebra o build se o navegador importar o arquivo.',
      faca: "ponha `import 'server-only'` na primeira linha.",
    }
  }
  return null
}

/**
 * Plano acima do limite não é gravado: todo agente da spec relê o plano. Edição que não aumenta passa,
 * para dar para cortar um plano antigo.
 * @param {any} travas
 * @param {string} rel
 * @param {string | null} antes
 * @param {string | null} depois
 * @returns {Bloqueio | null}
 */
export function conferirPlano(travas, rel, antes, depois) {
  if (depois === null || !/^doc\/specs\/(concluidas\/)?\d{3}-[^/]+\/plano\.md$/.test(rel))
    return null
  const limite = travas.orcamento.planoCaracteres
  if (depois.length <= limite || (antes !== null && depois.length <= antes.length)) return null
  return {
    oQue: `gravar ${rel} com ${depois.length} caracteres; o limite é ${limite}.`,
    porQue: 'todo agente da spec relê o plano, e cada caractere a mais se paga várias vezes.',
    faca: 'escreva de novo sem copiar a spec, sem código pronto e sem passo óbvio.',
  }
}

/**
 * Todas as regras de uma edição de arquivo pelo Claude.
 * @param {{
 *   travas: any, rel: string, antes: string | null, depois: string | null, skills: string[],
 *   noHistorico: boolean
 * }} edicao `noHistorico`: o arquivo já existe no último commit
 * @returns {Bloqueio | null}
 */
export function avaliarArquivo({ travas, rel, antes, depois, skills, noHistorico }) {
  if (travas.banco && noHistorico && rel.startsWith(travas.banco.historico))
    return bloqueioHistorico(rel)
  // No template não há ADR para proteger: só criar uma é recusado.
  if (ehAdr(travas, rel) && travas.template && antes === null) return bloqueioAdrNoTemplate()
  if (ehAdr(travas, rel) && !travas.template) {
    const bloqueio = conferirAdr(antes, depois)
    if (bloqueio) return bloqueio
  }
  if (rel === 'package.json') {
    const novas = dependenciasNovas(antes, depois)
    if (novas.length > 0) return bloqueioDependencia(novas.join(', '))
  }
  return (
    conferirProduto(travas, rel, skills) ??
    conferirSpecNaEdicao(travas, rel, antes, depois) ??
    conferirPlano(travas, rel, antes, depois) ??
    conferirContexto(travas, rel, skills) ??
    (antes === null ? conferirEstrutura(travas, rel) : null) ??
    conferirChaves(rel, depois) ??
    conferirSegredos(rel, antes, depois)
  )
}

/** @param {string} rel @returns {Bloqueio} */
export function bloqueioHistorico(rel) {
  return {
    oQue: `mudar ${rel}, que já está num commit.`,
    porQue: 'outro banco pode já ter aplicado esta versão, e os dois ficariam diferentes.',
    faca: '/nova-migration cria outra que corrige esta.',
  }
}
