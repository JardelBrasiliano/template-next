// PreToolUse (Edit|Write): aplica as travas de arquivo. As regras estão em scripts/travas/regras.mjs.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { formatar, git, lerTravas, relativo, skillsAtivas } from '../../scripts/travas/nucleo.mjs'
import { avaliarArquivo } from '../../scripts/travas/regras.mjs'
import { lerEntrada, raiz } from './entrada.mjs'

const { tool_name: ferramenta, tool_input: dados = {}, cwd } = lerEntrada()
const rel = dados.file_path ? relativo(raiz, dados.file_path, cwd) : null
if (!rel) process.exit(0)

const antes = existsSync(join(raiz, rel)) ? readFileSync(join(raiz, rel), 'utf8') : null
let depois = dados.content ?? ''
if (ferramenta === 'Edit') {
  const { old_string: velho = '', new_string: novo = '', replace_all: todas = false } = dados
  depois = todas
    ? (antes ?? '').replaceAll(velho, () => novo)
    : (antes ?? '').replace(velho, () => novo)
}

const bloqueio = avaliarArquivo({
  travas: lerTravas(raiz),
  rel,
  antes,
  depois,
  skills: skillsAtivas(raiz),
  noHistorico: git(raiz, ['cat-file', '-e', `HEAD:${rel}`]) !== null,
})

if (bloqueio) {
  console.error(formatar(bloqueio))
  process.exit(2)
}
