// SessionStart: põe no contexto onde o projeto está, em até 6 linhas do PROGRESS.md. Com o MVP entregue e
// os arquivos dele ainda no projeto, mais uma linha lembra da limpeza.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { mvpEntregue } from '../skills/implementar/scripts/specs.mjs'
import { raiz } from './entrada.mjs'

const arquivo = join(raiz, 'PROGRESS.md')
if (existsSync(arquivo)) {
  const linhas = readFileSync(arquivo, 'utf8').split('\n')
  const estado = linhas.filter((linha) =>
    /^- (Fase|Spec em andamento|Próximo passo|Bloqueio):/.test(linha),
  )
  const ultima = linhas.find((linha) => /^- \d{4}-\d{2}-\d{2}: /.test(linha))
  const resumo = ['Estado do projeto (PROGRESS.md):', ...estado.slice(0, 4)]
  if (ultima) resumo.push(`- Última entrega: ${ultima.slice(2)}`)
  if (resumo.length > 1) console.log(resumo.join('\n'))
}

// O specs.mjs lê a partir da pasta atual.
process.chdir(raiz)
if (mvpEntregue())
  console.log('- MVP entregue: lembre o dono de rodar `pnpm mvp:limpar`, que mostra o que sai.')
