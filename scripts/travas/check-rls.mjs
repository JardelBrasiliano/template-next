// Toda tabela criada em migration liga RLS e tem teste pgTAP que a cita. Lê a árvore inteira, não só
// o que mudou. Se o RLS está mesmo ligado no banco, quem confere é rls_em_todas.test.sql.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { executar } from './nucleo.mjs'

const lerPasta = (/** @type {string} */ pasta) =>
  existsSync(pasta)
    ? readdirSync(pasta)
        .filter((nome) => nome.endsWith('.sql'))
        .sort()
        .map((nome) => readFileSync(join(pasta, nome), 'utf8').replace(/--.*$/gm, ''))
        .join('\n')
    : ''

/** @type {import('./tipos').Conferir} */
export function conferir({ raiz }, travas) {
  const sql = lerPasta(join(raiz, travas.banco.historico))
  const testes = lerPasta(join(raiz, travas.banco.testes))
  const criadas = [
    ...sql.matchAll(
      /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.|"public"\.)?"?(\w+)"?\s*\(/gi,
    ),
  ]
  const apagada = (/** @type {string} */ nome) =>
    new RegExp(`drop\\s+table\\s+(?:if\\s+exists\\s+)?(?:public\\.)?"?${nome}"?`, 'i').test(sql)

  return [...new Set(criadas.map(([, nome]) => String(nome)))]
    .filter((nome) => !apagada(nome))
    .flatMap((nome) => {
      const falta = []
      const liga = `alter\\s+table\\s+(?:only\\s+)?(?:public\\.|"public"\\.)?"?${nome}"?\\s+enable\\s+row\\s+level\\s+security`
      if (!new RegExp(liga, 'i').test(sql)) falta.push('não liga RLS')
      if (!new RegExp(`\\b${nome}\\b`).test(testes))
        falta.push(`não tem teste em ${travas.banco.testes}`)
      if (falta.length === 0) return []
      return [
        {
          oQue: `tabela ${nome}: ${falta.join(' e ')}.`,
          porQue: 'sem isso, qualquer conta pode ler o dado de outra, sem erro nenhum na tela.',
          faca: '/nova-migration já cria a policy e o teste.',
        },
      ]
    })
}

executar(import.meta.url, conferir)
