// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { createVerify, generateKeyPairSync } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Relativo a este arquivo: o teste roda igual no projeto e na pasta do módulo.
const BASE = join(dirname(fileURLToPath(import.meta.url)), '..')
const GUIA = 'doc/tecnico/analytics.md'
const EMAIL = 'leitor@exemplo.iam.gserviceaccount.com'
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const PRIVADA = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()

type Contagem = Record<string, number>
interface Chamada {
  url: string
  autorizacao: string | null
  corpo: string
}

// O script roda de verdade, num processo dele. Só o `fetch` é trocado, e nada chega ao Google.
const FETCH_FALSO = `
import { appendFileSync, readFileSync } from 'node:fs'
globalThis.fetch = async (url, { headers, body }) => {
  const autorizacao = new Headers(headers).get('authorization')
  appendFileSync(process.env.TESTE_CHAMADAS, JSON.stringify({ url, autorizacao, corpo: String(body) }) + '\\n')
  const { status, corpo } = JSON.parse(readFileSync(process.env.TESTE_RESPOSTAS, 'utf8'))[
    url.includes('oauth2') ? 'token' : 'dados'
  ]
  if (status === 0) throw new TypeError('fetch failed')
  return new Response(JSON.stringify(corpo), { status })
}
`

const linha = (valores: string[], total: number): object => ({
  dimensionValues: valores.map((value) => ({ value })),
  metricValues: [{ value: String(total) }],
})

/** Resposta do batchRunReports, com o período na coluna que o Google acrescenta. */
function relatorios(
  atual: Contagem,
  anterior: Contagem = {},
  canais: Record<string, Contagem> = {},
): object {
  const geral = Object.entries({ atual, anterior }).flatMap(([periodo, contagem]) =>
    Object.entries(contagem).map(([evento, total]) => linha([evento, periodo], total)),
  )
  const porCanal = Object.entries(canais).flatMap(([canal, contagem]) =>
    Object.entries(contagem).map(([evento, total]) => linha([canal, evento], total)),
  )
  return {
    reports: [
      { dimensionHeaders: [{ name: 'eventName' }, { name: 'dateRange' }], rows: geral },
      {
        dimensionHeaders: [{ name: 'sessionDefaultChannelGroup' }, { name: 'eventName' }],
        rows: porCanal,
      },
    ],
  }
}

let fora: string
let projeto: string

function funil(
  dados: { status: number; corpo: object },
  env: Record<string, string> = {},
  token: { status: number; corpo: object } = { status: 200, corpo: { access_token: 'tk' } },
): { codigo: number | null; erro: string; texto: string } {
  writeFileSync(join(fora, 'respostas.json'), JSON.stringify({ token, dados }))
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--import', join(fora, 'fetch.mjs'), join(BASE, 'scripts/funil.mjs')],
    {
      cwd: projeto,
      encoding: 'utf8',
      env: {
        PATH: process.env.PATH,
        NODE_ENV: 'test',
        TESTE_CHAMADAS: join(fora, 'chamadas.jsonl'),
        TESTE_RESPOSTAS: join(fora, 'respostas.json'),
        GA_PROPERTY_ID: '123456',
        GOOGLE_APPLICATION_CREDENTIALS: join(fora, 'chave.json'),
        ...env,
      },
    },
  )
  return { codigo: status, erro: stderr, texto: stdout }
}

const chamadas = (): Chamada[] => {
  const arquivo = join(fora, 'chamadas.jsonl')
  if (!existsSync(arquivo)) return []
  return readFileSync(arquivo, 'utf8')
    .trim()
    .split('\n')
    .map((texto) => JSON.parse(texto) as Chamada)
}

beforeEach(() => {
  fora = realpathSync(mkdtempSync(join(tmpdir(), 'funil-')))
  projeto = join(fora, 'projeto')
  mkdirSync(join(projeto, dirname(GUIA)), { recursive: true })
  writeFileSync(join(projeto, GUIA), readFileSync(join(BASE, GUIA), 'utf8'))
  writeFileSync(join(fora, 'fetch.mjs'), FETCH_FALSO)
  writeFileSync(
    join(fora, 'chave.json'),
    JSON.stringify({ client_email: EMAIL, private_key: PRIVADA }),
  )
})

afterEach(() => rmSync(fora, { recursive: true, force: true }))

describe('pnpm funil', () => {
  it('mostra os passos, a maior queda, o que piorou e os canais, em até 25 linhas', () => {
    const { codigo, texto } = funil({
      status: 200,
      corpo: relatorios(
        { page_view: 2000, sign_up: 180, core_action: 120, view_offer: 60, purchase: 12 },
        { page_view: 1800, sign_up: 270, core_action: 150, view_offer: 70, purchase: 14 },
        {
          Direct: { page_view: 500, sign_up: 80 },
          'Organic Social': { page_view: 1500, sign_up: 100 },
        },
      ),
    })

    expect(codigo).toBe(0)
    expect(texto).toMatch(/Visitou\s+2\.000 \(1\.800\)/)
    expect(texto).toMatch(/Criou conta\s+180, 9% \(270, 15%\)/)
    expect(texto).toContain('Maior queda: Visitou → Criou conta. 91% param aqui.')
    expect(texto).toContain('Piorou: Visitou → Criou conta foi de 15% para 9%.')
    expect(texto).toMatch(/Organic Social: 1\.500 → 100, 6,7%\n {2}Direct: 500 → 80, 16%/)
    expect(texto).not.toContain('Aviso')
    expect(texto.trim().split('\n').length).toBeLessThanOrEqual(25)
  })

  it('com pouca gente, avisa que é pista e não diz que piorou', () => {
    const { texto } = funil({
      status: 200,
      corpo: relatorios({ page_view: 40, sign_up: 2 }, { page_view: 50, sign_up: 10 }),
    })

    expect(texto).toContain('só 40 pessoas antes da maior queda')
    expect(texto).toContain('`core_action` zerado')
    expect(texto).not.toContain('Piorou')
  })

  it('a maior queda ignora o passo com pouca gente quando há outro com bastante', () => {
    const { texto } = funil({
      status: 200,
      corpo: relatorios({ page_view: 2000, sign_up: 180, core_action: 5 }),
    })

    // 97% de queda com 180 pessoas ganha de 100% com 5.
    expect(texto).toContain('Maior queda: Criou conta → Usou o principal. 97,2% param aqui.')
  })

  it('segue a tabela do guia quando o dono tira um passo', () => {
    const guia = readFileSync(join(projeto, GUIA), 'utf8')
    writeFileSync(join(projeto, GUIA), guia.replace(/^\| Criou conta.*\n/m, ''))
    const { texto } = funil({
      status: 200,
      corpo: relatorios({ page_view: 1000, core_action: 300 }),
    })

    expect(texto).toMatch(/Usou o principal\s+300, 30%/)
    expect(texto).not.toContain('Criou conta')
    expect(chamadas()[1]?.corpo).not.toContain('sign_up')
  })

  it('assina o pedido só para leitura e pede os dois períodos', () => {
    funil({ status: 200, corpo: relatorios({ page_view: 1 }) })
    const [token, dados] = chamadas()
    const jwt = new URLSearchParams(token?.corpo).get('assertion') ?? ''
    const [cabecalho = '', conteudo = '', assinatura = ''] = jwt.split('.')

    expect(
      createVerify('RSA-SHA256')
        .update(`${cabecalho}.${conteudo}`)
        .verify(publicKey, assinatura, 'base64url'),
    ).toBe(true)
    expect(JSON.parse(Buffer.from(conteudo, 'base64url').toString())).toMatchObject({
      iss: EMAIL,
      aud: 'https://oauth2.googleapis.com/token',
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
    })
    expect(dados).toMatchObject({
      url: 'https://analyticsdata.googleapis.com/v1beta/properties/123456:batchRunReports',
      autorizacao: 'Bearer tk',
    })
    expect(JSON.parse(dados?.corpo ?? '{}')).toMatchObject({
      requests: [
        {
          dateRanges: [
            { name: 'atual', startDate: '28daysAgo', endDate: 'yesterday' },
            { name: 'anterior', startDate: '56daysAgo', endDate: '29daysAgo' },
          ],
        },
        {},
      ],
    })
  })

  it('sem nenhuma visita, diz o que conferir', () => {
    const { codigo, texto } = funil({ status: 200, corpo: { reports: [{}, {}] } })

    expect(codigo).toBe(0)
    expect(texto).toContain('Ninguém em "Visitou"')
  })

  it('recusa a configuração errada antes de chamar o Google', () => {
    const vazio = { status: 200, corpo: {} }
    writeFileSync(join(projeto, 'chave.json'), readFileSync(join(fora, 'chave.json')))
    writeFileSync(join(fora, 'outra.json'), '{"token":"valor-que-nao-pode-aparecer"}')
    const configuracoes: Record<string, string>[] = [
      { GA_PROPERTY_ID: '' },
      { GA_PROPERTY_ID: 'G-ABC1234567' },
      { GOOGLE_APPLICATION_CREDENTIALS: '' },
      { GOOGLE_APPLICATION_CREDENTIALS: join(fora, 'nada.json') },
      { GOOGLE_APPLICATION_CREDENTIALS: join(projeto, 'chave.json') },
      { GOOGLE_APPLICATION_CREDENTIALS: join(fora, 'outra.json') },
    ]
    const erros = configuracoes.map((env) => funil(vazio, env))

    expect(erros.map(({ codigo }) => codigo)).toEqual([1, 1, 1, 1, 1, 1])
    expect(erros.map(({ erro }) => erro)).toEqual([
      expect.stringContaining('está vazio'),
      expect.stringContaining('não é o número'),
      expect.stringContaining('está vazio'),
      expect.stringContaining('não existe'),
      expect.stringContaining('dentro do projeto'),
      expect.stringContaining('conta de serviço'),
    ])
    expect(erros.map(({ erro }) => erro).join('')).not.toContain('nao-pode-aparecer')
    expect(chamadas()).toEqual([])
  })

  it('traduz a recusa do Google no que fazer, sem mostrar a chave', () => {
    const recusa = (status: number, error: object): string =>
      funil({ status, corpo: { error } }).erro
    const erros = [
      recusa(403, { details: [{ reason: 'SERVICE_DISABLED' }] }),
      recusa(403, { status: 'PERMISSION_DENIED' }),
      recusa(429, {}),
      recusa(0, {}),
      funil({ status: 200, corpo: {} }, {}, { status: 400, corpo: { error: 'invalid_grant' } })
        .erro,
    ]

    expect(erros).toEqual([
      expect.stringContaining('falta ativar'),
      expect.stringContaining(`Leitor a ${EMAIL}`),
      expect.stringContaining('cota'),
      expect.stringContaining('Confira a internet'),
      expect.stringContaining('invalid_grant'),
    ])
    expect(erros.join('')).not.toMatch(/PRIVATE KEY|Bearer|\n\s+at /)
  })

  it('todo passo da tabela existe no código', () => {
    const guia = readFileSync(join(BASE, GUIA), 'utf8')
    const eventos = readFileSync(join(BASE, 'src/@analytics/events.ts'), 'utf8')
    const passos = [...guia.matchAll(/^\|[^|]+\| `([a-z_]+)` \|/gm)].map(([, evento]) => evento)

    expect(passos[0]).toBe('page_view')
    for (const evento of passos.slice(1))
      expect(eventos).toMatch(new RegExp(`^ {2}${evento}:`, 'm'))
  })
})
