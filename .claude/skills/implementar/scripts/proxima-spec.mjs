// Próxima spec a construir. Saída: um JSON curto.
//   node .claude/skills/implementar/scripts/proxima-spec.mjs mvp   a próxima aprovada, na ordem do mvp.md
//   node .claude/skills/implementar/scripts/proxima-spec.mjs NNN   a spec pedida
import { acharSpec, ordemDoMvp } from './specs.mjs'

const pedido = process.argv[2] ?? 'mvp'
const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}

if (pedido === 'mvp') {
  const ordem = ordemDoMvp()
  if (ordem.length === 0) sair('doc/produto/mvp.md não existe ou não lista specs. Rode /briefing.')
  const specs = ordem.map(
    (numero) => acharSpec(numero) ?? sair(`mvp.md cita a spec ${numero}, que não existe.`),
  )
  const aprovadas = specs.filter(({ status }) => status === 'aprovada')
  const rascunhos = specs.filter(({ status }) => status === 'rascunho').map(({ numero }) => numero)
  console.log(
    JSON.stringify({ proxima: aprovadas[0] ?? null, faltam: aprovadas.length, rascunhos }),
  )
} else if (/^\d{3}$/.test(pedido)) {
  const spec = acharSpec(pedido) ?? sair(`A spec ${pedido} não existe.`)
  if (spec.status !== 'aprovada')
    sair(`A spec ${pedido} está ${spec.status}. Só se constrói spec aprovada.`)
  console.log(JSON.stringify({ proxima: spec, faltam: 1, rascunhos: [] }))
} else {
  sair('Uso: proxima-spec.mjs mvp | NNN')
}
