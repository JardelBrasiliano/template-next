// Lê o funil no Google Analytics 4 e diz onde as pessoas param, em poucas linhas.
//   pnpm funil
//
// Os passos vêm da tabela "Funil" de doc/tecnico/analytics.md. GA_PROPERTY_ID e
// GOOGLE_APPLICATION_CREDENTIALS ficam em .env.development.local; a chave, fora do repositório.
import { createSign } from 'node:crypto'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, relative, resolve } from 'node:path'

const GUIA = 'doc/tecnico/analytics.md'
const URL_TOKEN = 'https://oauth2.googleapis.com/token'
const ESCOPO = 'https://www.googleapis.com/auth/analytics.readonly'
const PERIODOS = [
  { name: 'atual', startDate: '28daysAgo', endDate: 'yesterday' },
  { name: 'anterior', startDate: '56daysAgo', endDate: '29daysAgo' },
]
// Com menos gente que isso num passo, uma ou duas pessoas já mudam a taxa.
const POUCA_GENTE = 100
const MAX_CANAIS = 5

/** @typedef {{ nome: string, evento: string }} Passo */
/** @typedef {{ client_email: string, private_key: string }} Conta */
/** @typedef {{ dimensionHeaders?: { name: string }[], rows?: { dimensionValues: { value: string }[], metricValues: { value: string }[] }[], metadata?: { subjectToThresholding?: boolean } }} Relatorio */

/** @param {string} mensagem @returns {never} */
function sair(mensagem) {
  console.error(`funil: ${mensagem}`)
  process.exit(1)
}

/** @returns {Passo[]} */
function lerPassos() {
  const guia = existsSync(GUIA) ? readFileSync(GUIA, 'utf8') : ''
  const secao = /^## Funil\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(guia)?.[1] ?? ''
  const passos = [...secao.matchAll(/^\|\s*([^|]+?)\s*\|\s*`([a-z][a-z0-9_]*)`\s*\|/gm)].map(
    ([, nome, evento]) => ({ nome, evento }),
  )
  if (passos.length < 2) sair(`a tabela "Funil" de ${GUIA} precisa de dois passos ou mais.`)
  return passos
}

function lerPropriedade() {
  const id = process.env.GA_PROPERTY_ID?.trim() ?? ''
  if (/^\d+$/.test(id)) return id
  const motivo = id ? 'não é o número da propriedade (o G-... é outro código)' : 'está vazio'
  return sair(`GA_PROPERTY_ID ${motivo}. Veja "Ler o funil" em ${GUIA}.`)
}

/** @returns {Conta} */
function lerConta() {
  const informado = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim() ?? ''
  if (!informado) {
    sair(`GOOGLE_APPLICATION_CREDENTIALS está vazio. Veja "Ler o funil" em ${GUIA}.`)
  }
  const arquivo = resolve(informado.replace(/^~(?=\/)/, homedir()))
  if (!existsSync(arquivo)) {
    sair('o arquivo de GOOGLE_APPLICATION_CREDENTIALS não existe. Confira o caminho.')
  }
  const rel = relative(realpathSync(process.cwd()), realpathSync(arquivo))
  if (!rel.startsWith('..') && !isAbsolute(rel)) {
    sair('a chave do Google está dentro do projeto. Mova para fora e corrija o caminho.')
  }
  try {
    const conta = JSON.parse(readFileSync(arquivo, 'utf8'))
    if (conta.client_email && conta.private_key) return conta
  } catch {
    // Cai na mensagem abaixo, que não mostra nada do conteúdo.
  }
  return sair('o arquivo da chave não é o JSON de uma conta de serviço. Baixe a chave de novo.')
}

/** @param {string} url @param {RequestInit} opcoes */
async function chamar(url, opcoes) {
  try {
    const resposta = await fetch(url, {
      ...opcoes,
      method: 'POST',
      signal: AbortSignal.timeout(15_000),
    })
    return { status: resposta.status, corpo: await resposta.json() }
  } catch {
    return sair('o Google não respondeu. Confira a internet e tente de novo.')
  }
}

/** @param {Conta} conta @returns {Promise<string>} */
async function pedirToken(conta) {
  const parte = (/** @type {object} */ dados) =>
    Buffer.from(JSON.stringify(dados)).toString('base64url')
  const agora = Math.floor(Date.now() / 1000)
  const pedido = `${parte({ alg: 'RS256', typ: 'JWT' })}.${parte({
    iss: conta.client_email,
    scope: ESCOPO,
    aud: URL_TOKEN,
    iat: agora,
    exp: agora + 600,
  })}`
  let assinatura = ''
  try {
    assinatura = createSign('RSA-SHA256').update(pedido).sign(conta.private_key, 'base64url')
  } catch {
    sair('a chave privada do arquivo está incompleta. Baixe a chave de novo.')
  }
  const { status, corpo } = await chamar(URL_TOKEN, {
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${pedido}.${assinatura}`,
    }),
  })
  if (status === 200 && corpo.access_token) return corpo.access_token
  return sair(
    `o Google recusou a chave (${corpo.error ?? status}). Ela foi apagada, ou o relógio do computador está errado.`,
  )
}

/** @param {string} propriedade @param {Conta} conta @param {Passo[]} passos @returns {Promise<Relatorio[]>} */
async function pedirRelatorios(propriedade, conta, passos) {
  const token = await pedirToken(conta)
  const so = (/** @type {Passo[]} */ itens) => ({
    filter: {
      fieldName: 'eventName',
      inListFilter: { values: itens.map(({ evento }) => evento) },
    },
  })
  const metrics = [{ name: 'totalUsers' }]
  const { status, corpo } = await chamar(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propriedade}:batchRunReports`,
    {
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            dateRanges: PERIODOS,
            dimensions: [{ name: 'eventName' }],
            metrics,
            dimensionFilter: so(passos),
          },
          {
            dateRanges: PERIODOS.slice(0, 1),
            dimensions: [{ name: 'sessionDefaultChannelGroup' }, { name: 'eventName' }],
            metrics,
            dimensionFilter: so(passos.slice(0, 2)),
          },
        ],
      }),
    },
  )
  if (status === 200) return corpo.reports ?? []
  const erro = corpo.error ?? {}
  if (JSON.stringify(erro.details ?? []).includes('SERVICE_DISABLED')) {
    sair('falta ativar a "Google Analytics Data API" no projeto do Google Cloud da chave.')
  }
  if (status === 403) {
    sair(
      `sem acesso à propriedade ${propriedade}. Confira o número e, no GA4, dê o papel de Leitor a ${conta.client_email}.`,
    )
  }
  if (status === 429) sair('a cota do Google acabou. Tente de novo em uma hora.')
  return sair(`o Google devolveu o erro ${status}: ${erro.message ?? 'sem detalhe'}`)
}

/**
 * Pessoas por combinação de dimensões, na ordem pedida em `colunas`.
 * @param {Relatorio | undefined} relatorio @param {string[]} colunas
 */
function contar(relatorio, colunas) {
  const posicoes = colunas.map((coluna) =>
    (relatorio?.dimensionHeaders ?? []).findIndex(({ name }) => name === coluna),
  )
  return new Map(
    (relatorio?.rows ?? []).map(({ dimensionValues, metricValues }) => [
      posicoes.map((posicao) => dimensionValues[posicao]?.value).join('|'),
      Number(metricValues[0]?.value ?? 0),
    ]),
  )
}

const numero = (/** @type {number} */ valor) => valor.toLocaleString('pt-BR')
const taxa = (/** @type {number} */ parte, /** @type {number} */ base) =>
  (parte / base).toLocaleString('pt-BR', { style: 'percent', maximumFractionDigits: 1 })

/**
 * Quanto a taxa piorou, em desvios padrão. Abaixo de 2, pode ser só acaso.
 * @param {{ base: number, parte: number }} atual @param {{ base: number, parte: number }} anterior
 */
function piora(atual, anterior) {
  if (Math.min(atual.base, anterior.base) < POUCA_GENTE) return 0
  const junta = (atual.parte + anterior.parte) / (atual.base + anterior.base)
  if (junta <= 0 || junta >= 1) return 0
  const desvio = Math.sqrt(junta * (1 - junta) * (1 / atual.base + 1 / anterior.base))
  return (anterior.parte / anterior.base - atual.parte / atual.base) / desvio
}

/** @param {Passo[]} passos @param {Relatorio[]} relatorios @returns {string[]} */
function montar(passos, relatorios) {
  const [geral, porCanal] = relatorios
  const pessoas = contar(geral, ['dateRange', 'eventName'])
  const dados = passos.map(({ nome, evento }) => ({
    nome,
    evento,
    atual: pessoas.get(`atual|${evento}`) ?? 0,
    anterior: pessoas.get(`anterior|${evento}`) ?? 0,
  }))
  const [primeiro, segundo] = dados
  if (primeiro.atual === 0) {
    return [
      `Ninguém em "${primeiro.nome}" nos últimos 28 dias, até ontem.`,
      `O GA4 leva até 2 dias para somar. Passou disso? Confira "Ligar em produção" em ${GUIA}.`,
    ]
  }

  const largura = Math.max(...dados.map(({ nome }) => nome.length))
  const linhas = ['Funil em pessoas: 28 dias até ontem, e os 28 anteriores entre parênteses.']
  dados.forEach((passo, i) => {
    const antes = dados[i - 1]
    const lado = (/** @type {'atual' | 'anterior'} */ periodo) =>
      antes?.[periodo] ? `, ${taxa(passo[periodo], antes[periodo])}` : ''
    linhas.push(
      `  ${passo.nome.padEnd(largura)}  ${numero(passo.atual)}${lado('atual')} (${numero(passo.anterior)}${lado('anterior')})`,
    )
  })
  linhas.push('A % é sobre o passo de cima.')

  const trechos = dados.slice(1).map((passo, i) => {
    const antes = dados[i]
    return {
      nome: `${antes.nome} → ${passo.nome}`,
      evento: passo.evento,
      atual: { base: antes.atual, parte: passo.atual },
      anterior: { base: antes.anterior, parte: passo.anterior },
    }
  })
  // Passo com pouca gente só entra na falta de outro: 0 de 2 pessoas não é a maior queda de ninguém.
  const quedas = trechos.filter(({ atual }) => atual.base > atual.parte)
  const queda =
    quedas
      .filter(({ atual }) => atual.base >= POUCA_GENTE)
      .sort((a, b) => a.atual.parte / a.atual.base - b.atual.parte / b.atual.base)[0] ?? quedas[0]
  if (queda) {
    const { base, parte } = queda.atual
    linhas.push('', `Maior queda: ${queda.nome}. ${taxa(base - parte, base)} param aqui.`)
  }
  const [pior] = trechos
    .map((trecho) => ({ ...trecho, forca: piora(trecho.atual, trecho.anterior) }))
    .sort((a, b) => b.forca - a.forca)
  if (pior.forca >= 2) {
    const { atual, anterior } = pior
    linhas.push(
      `Piorou: ${pior.nome} foi de ${taxa(anterior.parte, anterior.base)} para ${taxa(atual.parte, atual.base)}.`,
    )
  }

  const canais = contar(porCanal, ['sessionDefaultChannelGroup', 'eventName'])
  const visitas = [...canais]
    .filter(([chave]) => chave.endsWith(`|${primeiro.evento}`))
    .map(([chave, total]) => ({ canal: chave.split('|')[0], total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, MAX_CANAIS)
  if (visitas.length > 0) linhas.push('', `Canais, de "${primeiro.nome}" até "${segundo.nome}":`)
  for (const { canal, total } of visitas) {
    const chegou = canais.get(`${canal}|${segundo.evento}`) ?? 0
    linhas.push(`  ${canal}: ${numero(total)} → ${numero(chegou)}, ${taxa(chegou, total)}`)
  }

  const avisos = trechos
    .filter(({ atual }) => atual.base > 0 && atual.parte === 0)
    .map(({ evento }) => `\`${evento}\` zerado: ninguém chegou, ou falta o trackEvent no código.`)
  if (queda && queda.atual.base < POUCA_GENTE) {
    avisos.push(
      `só ${numero(queda.atual.base)} pessoas antes da maior queda: é pista, não conclusão.`,
    )
  }
  if (relatorios.some(({ metadata }) => metadata?.subjectToThresholding)) {
    avisos.push('o GA4 pode ter escondido grupos pequenos por privacidade.')
  }
  if (avisos.length > 0) linhas.push('', ...avisos.map((aviso) => `Aviso: ${aviso}`))
  return linhas
}

const passos = lerPassos()
const propriedade = lerPropriedade()
const relatorios = await pedirRelatorios(propriedade, lerConta(), passos)
console.log(montar(passos, relatorios).join('\n'))
