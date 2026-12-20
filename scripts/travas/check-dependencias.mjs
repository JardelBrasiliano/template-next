// Dependência nova só entra com uma ADR no mesmo commit ou PR.
import { executar } from './nucleo.mjs'
import { dependenciasNovas, ehAdr } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, antes, depois }, travas) {
  const pacote = 'package.json'
  const velho = antes(pacote)
  if (velho === null || !alterados.some(({ caminho }) => caminho === pacote)) return []

  // Troca de versão de um pacote que já existe passa: é manutenção, não escolha nova.
  const texto = JSON.stringify(
    Object.keys(JSON.parse(velho).dependencies ?? {}).concat(
      Object.keys(JSON.parse(velho).devDependencies ?? {}),
    ),
  )
  const novas = dependenciasNovas(velho, depois(pacote)).filter(
    (nome) => !texto.includes(`"${nome}"`),
  )
  const temAdr = alterados.some(({ status, caminho }) => status === 'A' && ehAdr(travas, caminho))
  if (novas.length === 0 || temAdr) return []
  return [
    {
      oQue: `dependência nova sem ADR (${novas.join(', ')}).`,
      porQue: 'cada pacote é tamanho, manutenção e risco.',
      faca: '/dependencia <pacote>, que avalia e registra.',
    },
  ]
}

executar(import.meta.url, conferir)
