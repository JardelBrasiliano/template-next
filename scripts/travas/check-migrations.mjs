// Migration que já está na base não muda nem sai.
import { executar } from './nucleo.mjs'
import { bloqueioHistorico } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados }, travas) {
  return alterados
    .filter(({ status, caminho }) => status !== 'A' && caminho.startsWith(travas.banco.historico))
    .map(({ caminho }) => bloqueioHistorico(caminho))
}

executar(import.meta.url, conferir)
