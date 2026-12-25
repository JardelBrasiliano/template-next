// Spec aprovada é congelada: só muda o status, ou o texto com entrada nova na seção "Histórico".
// Spec que muda de pasta (para doc/specs/concluidas/ e de volta) é conferida no lugar novo.
// A spec técnica pode ser apagada: ela sai do repositório ao concluir, e o git guarda o texto.
import { executar } from './nucleo.mjs'
import { specTecnica, statusSpec } from './regras.mjs'

const pastaDaSpec = (/** @type {string} */ caminho) => /\d{3}-[^/]+\/spec\.md$/.exec(caminho)?.[0]
const semStatus = (/** @type {string} */ texto) => texto.replace(/^status:.*$/m, '')
const historico = (/** @type {string} */ texto) =>
  (texto.split(/^## Histórico\s*$/m)[1] ?? '').split('\n').filter((linha) => /^- \S/.test(linha))

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, antes, depois }, travas) {
  const ehSpec = new RegExp(travas.specs)
  // Com --no-renames, mover é apagar num lugar e criar no outro: o par é a mesma NNN-nome/spec.md.
  const novas = new Map(
    alterados
      .filter(({ status, caminho }) => status === 'A' && ehSpec.test(caminho))
      .map(({ caminho }) => [pastaDaSpec(caminho), caminho]),
  )
  return alterados
    .filter(({ status, caminho }) => status !== 'A' && ehSpec.test(caminho))
    .flatMap(({ status, caminho }) => {
      const velha = antes(caminho)
      if (velha === null || statusSpec(velha) === 'rascunho') return []
      const destino = status === 'D' ? novas.get(pastaDaSpec(caminho)) : undefined
      const nova = depois(destino ?? caminho)
      if (nova === null && specTecnica(velha)) return []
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
