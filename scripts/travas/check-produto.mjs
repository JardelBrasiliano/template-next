// produto.md e mvp.md só mudam com uma linha nova em decisoes.md.
import { executar } from './nucleo.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, antes, depois }, travas) {
  const { arquivos, registro } = travas.produto
  const mudados = alterados.filter(({ caminho }) => arquivos.includes(caminho))
  if (mudados.length === 0) return []

  const linhas = (/** @type {string | null} */ texto) =>
    (texto ?? '').split('\n').filter((linha) => /^\|\s*\d{4}-\d{2}-\d{2}\s*\|/.test(linha))
  const velhas = new Set(linhas(antes(registro)))
  if (linhas(depois(registro)).some((linha) => !velhas.has(linha))) return []
  return [
    {
      oQue: `mudança em ${mudados.map(({ caminho }) => caminho).join(', ')} sem decisão registrada.`,
      porQue: `${registro} guarda por que o produto mudou, e não ganhou linha nova.`,
      faca: '/briefing <ideia>.',
    },
  ]
}

executar(import.meta.url, conferir)
