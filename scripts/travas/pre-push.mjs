// Recusa push do projeto para o repositório do template, como no projeto clonado direto do
// template sem `gh repo create --template`. O próprio template recebe push normalmente.
//   node scripts/travas/pre-push.mjs <remote> <endereço>   (o git passa os dois no pre-push)
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { formatar } from './nucleo.mjs'
import { ehTemplate, enderecoGit, PROJETO } from './regras.mjs'

/**
 * @param {string | null} textoProjeto conteúdo de `.projeto.json`
 * @param {string} endereco endereço do remote que vai receber o push
 * @param {string} raiz pasta do projeto, para resolver origem que é caminho local
 * @returns {import('./nucleo.mjs').Bloqueio | null}
 */
export function conferirPush(textoProjeto, endereco, raiz) {
  if (textoProjeto === null || ehTemplate(textoProjeto)) return null
  let origem
  try {
    origem = JSON.parse(textoProjeto).template?.origem
  } catch {
    return null
  }
  if (typeof origem !== 'string' || !origem) return null
  const local = (/** @type {string} */ texto) =>
    /^(\.|\/|file:)/.test(texto) ? resolve(raiz, texto.replace(/^file:\/\//, '')) : texto
  if (enderecoGit(local(endereco)) !== enderecoGit(local(origem))) return null
  return {
    oQue: `push para ${endereco}, que é o repositório do template.`,
    porQue: 'o projeto nasceu do template, e o código dele não vai para lá.',
    faca: 'crie o repositório do projeto e aponte o origin para ele: git remote set-url origin <url>.',
  }
}

const [, script, , endereco] = process.argv
if (script && pathToFileURL(realpathSync(script)).href === import.meta.url && endereco) {
  const raiz = process.cwd()
  const arquivo = join(raiz, PROJETO)
  const bloqueio = conferirPush(
    existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : null,
    endereco,
    raiz,
  )
  if (bloqueio) {
    console.error(formatar(bloqueio))
    process.exit(1)
  }
}
