// ADR aceita só muda a linha de status, para "Substituída por NNNN".
import { executar } from './nucleo.mjs'
import { conferirAdr, ehAdr } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, antes, depois }, travas) {
  return alterados
    .filter(({ status, caminho }) => status !== 'A' && ehAdr(travas, caminho))
    .flatMap(({ status, caminho }) => {
      const bloqueio = conferirAdr(antes(caminho), status === 'D' ? null : depois(caminho))
      return bloqueio ? [{ ...bloqueio, oQue: `${caminho}: ${bloqueio.oQue}` }] : []
    })
}

executar(import.meta.url, conferir)
