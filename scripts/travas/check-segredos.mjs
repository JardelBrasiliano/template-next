// Nenhuma chave secreta colada, nenhum segredo com nome público, nenhum módulo de servidor no navegador.
import { executar } from './nucleo.mjs'
import { conferirChaves, conferirSegredos } from './regras.mjs'

const COM_CODIGO = /^(src\/|\.env|next\.config|\.github\/)/

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, antes, depois }) {
  return alterados
    .filter(({ status }) => status !== 'D')
    .flatMap(({ caminho }) => {
      const texto = depois(caminho)
      const bloqueio = /^\.env(?!\.example$)/.test(caminho)
        ? {
            oQue: 'arquivo de ambiente no commit.',
            porQue: 'ele guarda valores reais.',
            faca: 'tire do stage com git restore --staged; só o .env.example entra.',
          }
        : (conferirChaves(caminho, texto) ??
          (COM_CODIGO.test(caminho) ? conferirSegredos(caminho, antes(caminho), texto) : null))
      return bloqueio ? [{ ...bloqueio, oQue: `${caminho}: ${bloqueio.oQue}` }] : []
    })
}

executar(import.meta.url, conferir)
