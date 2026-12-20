// Spec aprovada é congelada: só muda o status, ou o texto com entrada nova na seção "Histórico".
import { executar } from './nucleo.mjs'
import { statusSpec } from './regras.mjs'

const semStatus = (/** @type {string} */ texto) => texto.replace(/^status:.*$/m, '')
const historico = (/** @type {string} */ texto) =>
  (texto.split(/^## Histórico\s*$/m)[1] ?? '').split('\n').filter((linha) => /^- \S/.test(linha))

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, antes, depois }, travas) {
  const ehSpec = new RegExp(travas.specs)
  return alterados
    .filter(({ status, caminho }) => status !== 'A' && ehSpec.test(caminho))
    .flatMap(({ caminho }) => {
      const velha = antes(caminho)
      if (velha === null || statusSpec(velha) === 'rascunho') return []
      const nova = depois(caminho)
      if (nova !== null) {
        if (semStatus(nova) === semStatus(velha)) return []
        const registradas = new Set(historico(velha))
        if (historico(nova).some((linha) => !registradas.has(linha))) return []
      }
      return [
        {
          oQue: `${caminho} estava ${statusSpec(velha)} e mudou sem registro.`,
          porQue: 'o plano e o código foram feitos a partir dela.',
          faca: `/spec reabrir ${/\/(\d{3})-/.exec(caminho)?.[1] ?? 'NNN'}, que anota o motivo no Histórico.`,
        },
      ]
    })
}

executar(import.meta.url, conferir)
