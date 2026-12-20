// Stop, só na skill implementar: não deixa encerrar com mudança em src/ e erro de tipo.
import { spawnSync } from 'node:child_process'

import { git } from '../../scripts/travas/nucleo.mjs'
import { lerEntrada, raiz } from './entrada.mjs'

const MAX_LINHAS = 8

// `stop_hook_active`: o Claude já voltou uma vez por causa deste hook. Segurar de novo faria um laço.
if (lerEntrada().stop_hook_active === true) process.exit(0)

if (git(raiz, ['status', '--porcelain', '--', 'src'])?.trim()) {
  const { status, stdout } = spawnSync('pnpm', ['-s', 'typecheck'], { cwd: raiz, encoding: 'utf8' })
  if (status !== 0 && status !== null) {
    const erros = stdout.split('\n').filter((linha) => linha.includes('error TS'))
    console.error(
      [
        'Há erro de tipo em src/. Corrija, ou registre o bloqueio no PROGRESS.md:',
        ...erros.slice(0, MAX_LINHAS),
      ].join('\n'),
    )
    process.exit(2)
  }
}
