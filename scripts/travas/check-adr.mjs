// doc/tecnico/ só muda junto com o registro da decisão: ADR nova no produto, CHANGELOG no template.
import { executar } from './nucleo.mjs'
import { bloqueioAdrNoTemplate, ehAdr, registroDaDecisao } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir(comparacao, travas) {
  const { alterados } = comparacao
  if (
    travas.template &&
    alterados.some(({ status, caminho }) => status === 'A' && ehAdr(travas, caminho))
  ) {
    return [bloqueioAdrNoTemplate()]
  }
  const docs = alterados.filter(
    ({ caminho }) => caminho.startsWith(travas.docsTecnicos) && !caminho.startsWith(travas.adrs),
  )
  const registro = registroDaDecisao(travas, comparacao)
  if (docs.length === 0 || registro.tem) return []
  return [
    {
      oQue: `mudança em ${docs.map(({ caminho }) => caminho).join(', ')} sem ${registro.falta}.`,
      porQue: 'regra técnica muda com a decisão registrada no mesmo commit ou PR.',
      faca: registro.faca,
    },
  ]
}

executar(import.meta.url, conferir)
