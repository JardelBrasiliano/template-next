// Nenhum segredo com nome público, nenhum módulo de servidor no navegador.
import { executar } from './nucleo.mjs'
import { conferirSegredos } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, antes, depois }) {
  return alterados
    .filter(
      ({ status, caminho }) =>
        status !== 'D' && /^(src\/|\.env|next\.config|\.github\/)/.test(caminho),
    )
    .flatMap(({ caminho }) => {
      const bloqueio = /^\.env(?!\.example$)/.test(caminho)
        ? {
            oQue: 'arquivo de ambiente no commit.',
            porQue: 'ele guarda valores reais.',
            faca: 'tire do stage com git restore --staged; só o .env.example entra.',
          }
        : conferirSegredos(caminho, antes(caminho), depois(caminho))
      return bloqueio ? [{ ...bloqueio, oQue: `${caminho}: ${bloqueio.oQue}` }] : []
    })
}

executar(import.meta.url, conferir)
