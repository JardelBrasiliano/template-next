// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { findSecretValues } from '../scripts/travas/segredos.mjs'
import { criarRepo, type Repo } from './apoio'

// Valores falsos, montados em pedaços: inteiros aqui, a trava barraria este arquivo.
const CORPO = 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8'
const HEXA = '0123456789abcdef0123456789abcdef01234567'
const jwt = (dados: object): string =>
  [{ alg: 'HS256', typ: 'JWT' }, dados]
    .map((parte) => Buffer.from(JSON.stringify(parte)).toString('base64url'))
    .concat(CORPO)
    .join('.')
const STRIPE = `sk_${'live'}_${CORPO}`

const SECRETAS: [string, string][] = [
  ['Stripe', STRIPE],
  ['Stripe', `whsec${'_'}${CORPO}`],
  ['Supabase', `sb_${'secret'}_${CORPO}`],
  ['Supabase', `sbp${'_'}${HEXA}`],
  ['Supabase', jwt({ iss: 'supabase', role: 'service_role' })],
  ['Mercado Pago', `APP${'_USR'}-1234567890123456-010203-${HEXA.slice(0, 32)}-123456789`],
  ['Anthropic', `sk-${'ant'}-api03-${CORPO}`],
  ['OpenAI', `sk-${'proj'}-${CORPO}`],
  ['Google', `AI${'za'}${CORPO.slice(0, 35)}`],
  ['GitHub', `gh${'p'}_${CORPO}`],
  ['AWS', `AK${'IA'}A1B2C3D4E5F6G7H8`],
  ['Resend', `re${'_'}a1B2c3D4_${CORPO.slice(0, 24)}`],
  ['chave privada', `-----BEGIN ${'PRIVATE'} KEY-----\\n${CORPO}`],
  ['senha de banco', `postgres${'ql'}://postgres:${CORPO}@db.exemplo.supabase.co:5432/postgres`],
]

const LIBERADAS: [string, string][] = [
  ['chave publishable', `sb_publishable_${CORPO}`],
  ['JWT anon', jwt({ iss: 'supabase', role: 'anon' })],
  ['JWT de demonstração da CLI', jwt({ iss: 'supabase-demo', role: 'service_role' })],
  ['banco local', 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'],
  ['senha por preencher', 'postgresql://postgres:[YOUR-PASSWORD]@db.exemplo.supabase.co/postgres'],
  ['valor de exemplo', `sk_${'live'}_xxxxxxxxxxxxxxxxxxxxxxxxxxxx`],
  ['nome da variável', 'process.env.STRIPE_SECRET_KEY'],
  ['classe e hífen', 'sk-estimated-width-for-skeleton'],
]

describe('findSecretValues', () => {
  it.each(SECRETAS)('acha: %s', (tipo, valor) => {
    const achadas = findSecretValues(`const a = 1\nconst b = '${valor}'\n`)

    expect(achadas).toHaveLength(1)
    expect(achadas[0]?.tipo).toContain(tipo)
    expect(achadas[0]?.linha).toBe(2)
  })

  it.each(LIBERADAS)('libera: %s', (_nome, valor) => {
    expect(findSecretValues(`const b = '${valor}'\n`)).toEqual([])
  })
})

describe('trava de chave no arquivo', () => {
  let repo: Repo
  const escrever = (rel: string, content: string) =>
    repo.node('.claude/hooks/travas-arquivos.mjs', [], {
      tool_name: 'Write',
      tool_input: { file_path: `${repo.pasta}/${rel}`, content },
    })
  const checar = () => repo.node('scripts/travas/check-segredos.mjs')

  beforeAll(() => {
    repo = criarRepo()
    repo.commit('chore: base')
  })
  afterAll(() => repo.apagar())

  it('o hook recusa a chave, e a mensagem não repete o valor', () => {
    const { codigo, erro } = escrever('src/utils/pagar.ts', `export const k = '${STRIPE}'\n`)

    expect(codigo).toBe(2)
    expect(erro).toContain('Stripe')
    expect(erro).toContain('linha 1')
    expect(erro).toContain('gere outra')
    expect(erro).not.toContain(STRIPE)
  })

  it('o commit é recusado em qualquer pasta, inclusive em doc e em teste', () => {
    for (const rel of ['doc/nota.md', 'tests/pagar.test.ts', 'scripts/chave.json']) {
      repo.gravar(rel, `valor: ${STRIPE}\n`)
      repo.git('add', '-A')

      expect(checar().codigo).toBe(1)
      expect(checar().erro).toContain(rel)
      expect(checar().erro).not.toContain(STRIPE)
      repo.git('rm', '-qf', rel)
    }
    expect(checar().codigo).toBe(0)
  })
})
