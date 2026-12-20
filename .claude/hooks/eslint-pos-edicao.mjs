// PostToolUse (Edit|Write): roda o ESLint no arquivo editado e devolve os erros ao Claude.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { lerEntrada, raiz } from './entrada.mjs'

const MAX_LINHAS = 12
const arquivo = lerEntrada().tool_input?.file_path ?? ''
const eslint = join(raiz, 'node_modules/eslint/bin/eslint.js')

if (/\.tsx?$/.test(arquivo) && existsSync(arquivo) && existsSync(eslint)) {
  const { status, stdout } = spawnSync(
    process.execPath,
    [eslint, '--quiet', '--no-warn-ignored', arquivo],
    {
      cwd: raiz,
      encoding: 'utf8',
    },
  )
  if (status === 1) {
    console.error(stdout.trim().split('\n').slice(0, MAX_LINHAS).join('\n'))
    process.exit(2)
  }
}
