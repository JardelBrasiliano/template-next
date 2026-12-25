// Regra única de segredo: o nome público perigoso e o valor colado no arquivo. Usada pelo hook de
// arquivos, pelo check-segredos.mjs e pelos testes.

const SECRET_WORDS = /(SECRET|SERVICE_ROLE|PRIVATE|TOKEN|PASSWORD|KEY)/
const PUBLIC_KEY_WORDS = /(PUBLISHABLE|ANON)_KEY$/

/**
 * Diz se uma variável NEXT_PUBLIC_ tem nome de segredo.
 * @param {string} name
 * @returns {boolean}
 */
export function isSecretPublicName(name) {
  if (!name.startsWith('NEXT_PUBLIC_')) return false
  const rest = name.slice('NEXT_PUBLIC_'.length)
  if (PUBLIC_KEY_WORDS.test(rest)) return false
  return SECRET_WORDS.test(rest)
}

/**
 * Lista as variáveis NEXT_PUBLIC_ com nome de segredo citadas num texto.
 * @param {string} text
 * @returns {string[]}
 */
export function findSecretPublicNames(text) {
  const names = text.match(/NEXT_PUBLIC_[A-Z0-9_]+/g) ?? []
  return [...new Set(names)].filter(isSecretPublicName)
}

/** Texto de exemplo, como `sk_live_xxxx`, repete poucos caracteres, não tem número ou diz que é exemplo. */
const isRandom = (/** @type {string} */ value) =>
  new Set(value).size >= 8 && /\d/.test(value) && !/exampl|exempl/i.test(value)

/** Só o JWT com papel de administrador é segredo. O da CLI local é público e igual para todo mundo. */
function isServiceRoleJwt(/** @type {string} */ value) {
  try {
    const { iss, role } = JSON.parse(
      Buffer.from(String(value.split('.')[1]), 'base64url').toString('utf8'),
    )
    return role === 'service_role' && iss !== 'supabase-demo'
  } catch {
    return false
  }
}

/**
 * Formatos com prefixo próprio, que quase não dão alarme falso. Serviço novo com chave secreta ganha uma
 * linha aqui e um caso em tests/segredos.test.ts.
 * @type {{ tipo: string, padrao: RegExp, vale?: (valor: string) => boolean }[]}
 */
const FORMATS = [
  { tipo: 'chave da Stripe', padrao: /(?:[sr]k_(?:live|test)_|whsec_)[A-Za-z0-9+/=]{20,}/g },
  { tipo: 'chave secreta do Supabase', padrao: /sb_secret_[\w-]{20,}|sbp_[a-f0-9]{40}/g },
  {
    tipo: 'chave service_role do Supabase',
    padrao: /eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{20,}/g,
    vale: isServiceRoleJwt,
  },
  {
    tipo: 'token do Mercado Pago',
    padrao: /(?:APP_USR|TEST)-\d{10,}-\d{6}-[a-f0-9]{32}-\d+/g,
  },
  { tipo: 'chave da Anthropic', padrao: /sk-ant-[\w-]{20,}/g },
  { tipo: 'chave da OpenAI', padrao: /sk-(?!ant-)[\w-]{32,}/g },
  { tipo: 'chave de API do Google', padrao: /AIza[\w-]{35}/g },
  { tipo: 'token do GitHub', padrao: /gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{50,}/g },
  { tipo: 'chave da AWS', padrao: /AKIA[0-9A-Z]{16}/g },
  { tipo: 'chave do Resend', padrao: /re_[A-Za-z0-9]{8}_[A-Za-z0-9]{20,}/g },
  {
    tipo: 'chave privada',
    padrao: /-----BEGIN [A-Z ]*PRIVATE KEY-----(?:\\n|\s)+[A-Za-z0-9+/=]{20,}/g,
  },
  {
    tipo: 'senha de banco',
    padrao: /postgres(?:ql)?:\/\/[^:@\s/]+:[^@\s'"[<${]+@(?!localhost\b|127\.0\.0\.1\b)[^\s'"/]+/g,
    vale: () => true,
  },
]

/**
 * Acha chave secreta colada num texto. Não devolve o valor: ele iria para o terminal e para o log do CI.
 * @param {string} text
 * @returns {{ tipo: string, linha: number }[]}
 */
export function findSecretValues(text) {
  return FORMATS.flatMap(({ tipo, padrao, vale = isRandom }) =>
    [...text.matchAll(padrao)]
      .filter(({ 0: value, index }) => !/\w/.test(text[index - 1] ?? '') && vale(value))
      .map(({ index }) => ({ tipo, linha: text.slice(0, index).split('\n').length })),
  )
}
