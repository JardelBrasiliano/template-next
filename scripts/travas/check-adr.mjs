// doc/tecnico/ só muda junto com uma ADR nova.
import { executar } from './nucleo.mjs'
import { ehAdr } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados }, travas) {
  const docs = alterados.filter(
    ({ caminho }) => caminho.startsWith(travas.docsTecnicos) && !caminho.startsWith(travas.adrs),
  )
  const temAdr = alterados.some(({ status, caminho }) => status === 'A' && ehAdr(travas, caminho))
  if (docs.length === 0 || temAdr) return []
  return [
    {
      oQue: `mudança em ${docs.map(({ caminho }) => caminho).join(', ')} sem ADR nova.`,
      porQue: 'regra técnica muda com a decisão registrada no mesmo commit ou PR.',
      faca: '/adr <decisão>, e faça o commit dos dois juntos.',
    },
  ]
}

executar(import.meta.url, conferir)
