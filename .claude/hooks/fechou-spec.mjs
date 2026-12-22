// PostToolUse (Bash): anota a sessão que fechou uma spec ou uma rodada de ajustes. O parada.mjs lê.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { lerEntrada, raiz } from './entrada.mjs'

const FECHA = [
  /marcar-status\.mjs\s+(\d{3})\s+conclu[íi]da\b/,
  /ajustes\.mjs\s+(\d{3})\s+--feita\b/,
]

const { session_id: sessao, tool_input: dados = {} } = lerEntrada()
const comando = dados.command ?? ''
const spec = FECHA.map((padrao) => padrao.exec(comando)?.[1]).find(Boolean)

if (sessao && spec) {
  const pasta = join(raiz, '.claude/estado')
  mkdirSync(pasta, { recursive: true })
  writeFileSync(join(pasta, 'fechou.json'), JSON.stringify({ sessao, spec, quando: Date.now() }))
}
