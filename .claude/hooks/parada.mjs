// Depois de fechar uma spec, a sessão para: cada agente novo relê o projeto, e a conversa já está cheia.
// PreToolUse (Agent): recusa agente novo na sessão que fechou a spec.
// UserPromptSubmit: só avisa, para o dono ainda poder perguntar.
// O /clear abre outra sessão, com outro session_id, e libera.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { formatar } from '../../scripts/travas/nucleo.mjs'
import { acharSpec } from '../skills/implementar/scripts/specs.mjs'
import { lerEntrada, raiz } from './entrada.mjs'

const { hook_event_name: evento, session_id: sessao } = lerEntrada()

let fechou = null
try {
  fechou = JSON.parse(readFileSync(join(raiz, '.claude/estado/fechou.json'), 'utf8'))
} catch {
  process.exit(0)
}
if (!sessao || fechou?.sessao !== sessao) process.exit(0)

// O specs.mjs lê a partir da pasta atual. A spec técnica sai ao concluir, e o /ajustes não a acharia.
process.chdir(raiz)
const ajuste = acharSpec(fechou.spec) ? `/ajustes ${fechou.spec}` : '/spec'
const seguir = `/clear e depois ${ajuste} <o que mudar>, ou /implementar mvp para a próxima`

if (evento === 'UserPromptSubmit') {
  console.log(
    JSON.stringify({
      systemMessage: `A spec ${fechou.spec} fechou nesta sessão. Para seguir: ${seguir}.`,
    }),
  )
  process.exit(0)
}

console.error(
  formatar({
    oQue: `abrir agente depois de fechar a spec ${fechou.spec} nesta sessão.`,
    porQue: 'a conversa já carrega a spec inteira, e o agente novo relê o projeto do zero.',
    faca: `peça ao dono: ${seguir}.`,
  }),
)
process.exit(2)
