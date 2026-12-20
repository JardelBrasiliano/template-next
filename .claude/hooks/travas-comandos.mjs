// PreToolUse (Bash): aplica as travas de comando. As regras estão em scripts/travas/comandos.mjs.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { avaliarComando } from '../../scripts/travas/comandos.mjs'
import { formatar, git, lerTravas, relativo, skillsAtivas } from '../../scripts/travas/nucleo.mjs'
import { avaliarArquivo } from '../../scripts/travas/regras.mjs'
import { lerEntrada, raiz } from './entrada.mjs'

const { tool_input: dados = {}, cwd = raiz } = lerEntrada()
if (!dados.command) process.exit(0)

const travas = lerTravas(raiz)
const skills = skillsAtivas(raiz)

function conferirEscrita(caminho, pasta) {
  const rel = relativo(raiz, caminho, pasta ? resolve(cwd, pasta) : cwd)
  if (!rel) return null
  const inteiro = join(raiz, rel)
  const ehArquivo = existsSync(inteiro) && statSync(inteiro).isFile()
  return avaliarArquivo({
    travas,
    rel: existsSync(inteiro) && !ehArquivo ? `${rel}/` : rel,
    antes: ehArquivo ? readFileSync(inteiro, 'utf8') : null,
    // O conteúdo final não dá para saber pelo comando: vale o que já existe no arquivo.
    depois: null,
    skills,
    noHistorico: git(raiz, ['cat-file', '-e', `HEAD:${rel}`]) !== null,
  })
}

const bloqueio = avaliarComando({
  comando: dados.command,
  travas,
  branch: git(raiz, ['branch', '--show-current'])?.trim() ?? '',
  primeiroCommit: git(raiz, ['rev-parse', '--verify', 'HEAD']) === null,
  conferirEscrita,
  foraDoProjeto: (pasta) => relativo(raiz, pasta, cwd) === null,
})

if (bloqueio) {
  console.error(formatar(bloqueio))
  process.exit(2)
}
