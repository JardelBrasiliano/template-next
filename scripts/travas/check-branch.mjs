// Sem commit direto nas branches protegidas, e a de produção só recebe PR da de trabalho.
import { bloqueioBranch } from './comandos.mjs'
import { executar, git } from './nucleo.mjs'

/** @type {import('./tipos').Conferir} */
export function conferir({ raiz, intervalo }, travas) {
  if (intervalo) {
    const { GITHUB_BASE_REF: destino, GITHUB_HEAD_REF: origem } = process.env
    if (destino !== travas.branchDeProducao || origem === travas.branchDeTrabalho) return []
    return [
      {
        oQue: `PR de ${origem} para a ${destino}.`,
        porQue: `a ${destino} é produção e só recebe o que já passou pela ${travas.branchDeTrabalho}.`,
        faca: `mude a base do PR para ${travas.branchDeTrabalho}.`,
      },
    ]
  }
  // O primeiro commit do repositório não tem para onde ir: passa.
  if (git(raiz, ['rev-parse', '--verify', 'HEAD']) === null) return []
  const branch = git(raiz, ['branch', '--show-current'])?.trim() ?? ''
  return travas.branchesProtegidas.includes(branch) ? [bloqueioBranch(branch)] : []
}

executar(import.meta.url, conferir)
