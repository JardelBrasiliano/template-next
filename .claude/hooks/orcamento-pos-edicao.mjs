// PostToolUse (Edit|Write): se o arquivo editado é de contexto, avisa o que estourou o orçamento.
// O tamanho do plano.md é barrado antes de gravar, em scripts/travas/regras.mjs (conferirPlano).
import { lerTravas, relativo } from '../../scripts/travas/nucleo.mjs'
import { estouradas, medir } from '../../scripts/travas/orcamento.mjs'
import { lerEntrada, raiz } from './entrada.mjs'

const { tool_input: dados = {} } = lerEntrada()
const rel = dados.file_path ? relativo(raiz, dados.file_path) : null

if (rel && (rel.startsWith('.claude/') || rel === 'PROGRESS.md' || rel === '.mcp.json')) {
  const acima = estouradas(medir(raiz, lerTravas(raiz).orcamento))
  if (acima.length > 0) {
    console.error(
      'Orçamento de contexto estourado. Corte ou mude de lugar (.claude/skills/contexto/references/onde-colocar.md):',
    )
    for (const { item, atual, limite } of acima.slice(0, 5))
      console.error(`- ${item}: ${atual}, limite ${limite}`)
    if (rel === 'PROGRESS.md')
      console.error('Para o PROGRESS.md: node scripts/rotacionar-progresso.mjs')
    process.exit(2)
  }
}
