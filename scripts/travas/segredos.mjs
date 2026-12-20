// Regra única de "nome de segredo", usada pelo hook de arquivos, pelo check-segredos.mjs e pelo
// teste de src/env.test.ts.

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
