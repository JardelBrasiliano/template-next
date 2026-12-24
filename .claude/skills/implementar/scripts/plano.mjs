// Leitura e conferência do plano.md, usada por bloco.mjs, ajustes.mjs e resumo.mjs.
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

const GRUPO = { tarefas: 2, arquivos: 10, criterios: 6 }

/** O campo da tarefa, do nome dele até o próximo item ou o fim da linha do `·`. */
const campos = (texto, nomes) =>
  [
    ...texto.matchAll(
      new RegExp(`\\*\\*(?:${nomes}):\\*\\*((?:(?!\\*\\*\\w+:\\*\\*|\\n- )[\\s\\S])*)`, 'g'),
    ),
  ]
    .map(([, valor]) => valor)
    .join('\n')

function tamanhoDa({ texto }) {
  const arquivos = campos(texto, 'Cria|Altera').match(/`[^`\s]+\.[a-z]+`/g) ?? []
  let banco = false
  // modulo:supabase
  banco = arquivos.some((arquivo) => arquivo.startsWith('`supabase/'))
  // /modulo:supabase
  return {
    arquivos: new Set(arquivos.filter((arquivo) => !/\.test\./.test(arquivo))),
    criterios: criterios(campos(texto, 'Cobre')),
    tela: texto.includes('**Design:**'),
    banco,
  }
}

/**
 * Junta tarefas pequenas e seguidas, para o mesmo agente fazer as duas: cada agente novo relê o projeto.
 * Não junta banco com tela, nem tarefa sem lista de arquivos, que não dá para medir.
 */
export function gruposDe(tarefas) {
  const grupos = []
  for (const tarefa of tarefas) {
    const novo = tamanhoDa(tarefa)
    const ultimo = grupos.at(-1)
    const arquivos = new Set([...(ultimo?.arquivos ?? []), ...novo.arquivos])
    const cobertos = new Set([...(ultimo?.criterios ?? []), ...novo.criterios])
    const cabe =
      ultimo &&
      ultimo.arquivos.size > 0 &&
      novo.arquivos.size > 0 &&
      ultimo.tarefas.at(-1) === tarefa.n - 1 &&
      ultimo.tarefas.length < GRUPO.tarefas &&
      arquivos.size <= GRUPO.arquivos &&
      cobertos.size <= GRUPO.criterios &&
      !((ultimo.banco || novo.banco) && (ultimo.tela || novo.tela))
    if (cabe)
      Object.assign(ultimo, {
        tarefas: [...ultimo.tarefas, tarefa.n],
        arquivos,
        criterios: cobertos,
        tela: ultimo.tela || novo.tela,
        banco: ultimo.banco || novo.banco,
      })
    else grupos.push({ ...novo, tarefas: [tarefa.n] })
  }
  return grupos.map(({ tarefas: numeros }) => numeros.join(' '))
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

  // Só cabeçalho, ou linha com as células vazias do modelo: ninguém pensou no que pode falhar.
  const foco = textoPlano.split(/^## Foco de revisão\s*$/m)[1]?.split(/^## /m)[0]
  const linhasDoFoco = foco?.match(/^\|.*[^|\s:-].*\|\s*$/gm) ?? []
  if (foco !== undefined && linhasDoFoco.length < 2) problemas.push('"Foco de revisão" vazio')

  for (const { n, texto } of tarefas) {
    for (const [, png] of texto.matchAll(/`(doc\/produto\/design\/[^`]+\.(?:png|jpe?g|webp))`/g))
      if (!existsSync(png)) problemas.push(`Tarefa ${n} cita ${png}, que não existe`)
  }
  return problemas
}
