// Dependência nova só entra com o registro da decisão no mesmo commit ou PR: ADR no produto,
// CHANGELOG no template.
import { executar } from './nucleo.mjs'
import { dependenciasNovas, registroDaDecisao } from './regras.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir(comparacao, travas) {
  const { alterados, antes, depois } = comparacao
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
  const registro = registroDaDecisao(travas, comparacao)
  if (novas.length === 0 || registro.tem) return []
  return [
    {
      oQue: `dependência nova sem ${registro.falta} (${novas.join(', ')}).`,
      porQue: 'cada pacote é tamanho, manutenção e risco.',
      faca: travas.template ? registro.faca : '/dependencia <pacote>, que avalia e registra.',
    },
  ]
}

executar(import.meta.url, conferir)
