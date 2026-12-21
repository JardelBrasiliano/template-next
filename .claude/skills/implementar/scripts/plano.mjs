// Leitura e conferência do plano.md, usada por bloco.mjs, resumo.mjs e o hook de orçamento.
import { existsSync, readFileSync } from 'node:fs'

const TRAVAS = '.claude/travas/travas.json'

/** Separa o que vale para todas as tarefas e cada tarefa. */
export function lerPlano(texto) {
  const [comum = '', depois = ''] = texto.split(/^## Tarefas\s*$/m)
  const tarefas = depois
    .split(/^## /m)[0]
    .split(/^(?=### Tarefa \d+)/m)
    .filter((trecho) => trecho.startsWith('### Tarefa'))
    .map((trecho) => {
      const [, n, titulo] = /^### Tarefa (\d+):?\s*(.*)$/m.exec(trecho)
      return {
        n: Number(n),
        titulo: titulo.trim(),
        texto: trecho,
        feita: trecho.includes('[x]') && !trecho.includes('[ ]'),
      }
    })
  return { comum, tarefas }
}

/** Expande "CA1 a CA3" e devolve os critérios citados. */
function criterios(texto) {
  const expandido = texto.replace(/\bCA(\d+) a CA(\d+)\b/g, (_, de, ate) =>
    Array.from({ length: Number(ate) - Number(de) + 1 }, (__, i) => `CA${Number(de) + i}`).join(
      ' ',
    ),
  )
  return new Set(expandido.match(/\bCA\d+\b/g) ?? [])
}

/** O que a autorrevisão consegue conferir sem IA. Lista vazia: nada a corrigir. */
export function problemasDoPlano(textoPlano, textoSpec) {
  const limites = JSON.parse(readFileSync(TRAVAS, 'utf8')).orcamento
  const { tarefas } = lerPlano(textoPlano)
  const problemas = []
  if (textoPlano.length > limites.planoCaracteres)
    problemas.push(
      `plano com ${textoPlano.length} caracteres; o limite é ${limites.planoCaracteres}`,
    )
  if (tarefas.length > limites.planoTarefas)
    problemas.push(`${tarefas.length} tarefas; o limite é ${limites.planoTarefas}`)

  const cobertos = criterios(tarefas.map(({ texto }) => texto).join('\n'))
  const pedidos = textoSpec.split(/^## Critérios de aceite\s*$/m)[1]?.split(/^## /m)[0] ?? ''
  const faltando = [...criterios(pedidos)].filter((criterio) => !cobertos.has(criterio))
  if (faltando.length > 0) problemas.push(`sem tarefa: ${faltando.join(', ')}`)

  for (const { n, texto } of tarefas) {
    for (const [, png] of texto.matchAll(/`(doc\/produto\/design\/[^`]+\.(?:png|jpe?g|webp))`/g))
      if (!existsSync(png)) problemas.push(`Tarefa ${n} cita ${png}, que não existe`)
  }
  return problemas
}
