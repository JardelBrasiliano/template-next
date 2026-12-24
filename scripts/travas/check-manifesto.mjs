// No template, arquivo novo precisa de regra em doc/template/manifesto.json. Sem ela, ele não chega
// aos projetos na atualização, e ninguém percebe.
import { classificar, lerManifesto, MANIFESTO } from './manifesto.mjs'
import { executar } from './nucleo.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ alterados, depois }, travas) {
  if (!travas.template) return []
  const texto = depois(MANIFESTO)
  if (texto === null) return []
  const regras = lerManifesto(texto)
  const soltos = alterados
    .filter(({ status, caminho }) => status === 'A' && classificar(regras, caminho) === null)
    .map(({ caminho }) => caminho)
  if (soltos.length === 0) return []
  return [
    {
      oQue: `arquivo novo sem regra no manifesto (${soltos.join(', ')}).`,
      porQue: 'sem regra, ele fica fora da atualização dos projetos criados do template.',
      faca: `acrescente a regra em ${MANIFESTO}: template, semente, relatorio ou projeto.`,
    },
  ]
}

executar(import.meta.url, conferir)
