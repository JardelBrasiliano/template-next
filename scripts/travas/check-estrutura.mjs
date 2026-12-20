// Arquivo novo em src/ só nas pastas do desenho (pastasSrc em .claude/travas/travas.json).
import { executar } from './nucleo.mjs'
import { conferirEstrutura } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados }, travas) {
  const bloqueios = alterados
    .filter(({ status }) => status === 'A')
    .map(({ caminho }) => conferirEstrutura(travas, caminho))
    .filter((bloqueio) => bloqueio !== null)
  return [...new Map(bloqueios.map((bloqueio) => [bloqueio.oQue, bloqueio])).values()]
}

executar(import.meta.url, conferir)
