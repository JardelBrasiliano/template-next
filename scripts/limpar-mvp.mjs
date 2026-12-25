// Tira do projeto o que só servia para construir o MVP, e aponta o que ficou morto no código.
//   pnpm mvp:limpar               mostra o que sai e o que revisar, sem gravar nada
//   pnpm mvp:limpar --aplicar     apaga, depois do ok do dono
//   pnpm mvp:limpar --sem-knip    não procura código sem uso (o knip vem da rede)
//
// A spec concluída fica: o /ajustes e o /spec reabrir leem dela. O plano já saiu ao concluir.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { acharSpec, ordemDoMvp } from '../.claude/skills/implementar/scripts/specs.mjs'

const KNIP = 'knip@6.58.0'
const MVP = 'doc/produto/mvp.md'
const SAEM = [MVP, 'doc/produto/prompt-mvp.md']
const DECISOES = 'doc/produto/decisoes.md'
const ROADMAP = 'doc/produto/roadmap/README.md'
const PROGRESSO = 'PROGRESS.md'
const GERADOS = /^src\/(styled-system\/|@supabase\/database\.types\.ts$)/
const MENCAO = /\bMVP\b|\bspecs? \d{3}\b|doc\/specs\/\d{3}/i
const MAX_LINHAS = 20

/** @typedef {{ name: string }} Item */
/** @typedef {{ file: string, files?: Item[], exports?: Item[], types?: Item[], dependencies?: Item[], devDependencies?: Item[] }} Achado */

const ler = (/** @type {string} */ rel) => (existsSync(rel) ? readFileSync(rel, 'utf8') : '')

/** @param {string} mensagem @returns {never} */
function sair(mensagem) {
  console.error(`mvp:limpar: ${mensagem}`)
  process.exit(1)
}

/** @param {string} titulo @param {string[]} linhas */
function mostrar(titulo, linhas) {
  if (linhas.length === 0) return
  console.log(`\n${titulo}`)
  for (const linha of linhas.slice(0, MAX_LINHAS)) console.log(`  ${linha}`)
  if (linhas.length > MAX_LINHAS) console.log(`  e mais ${linhas.length - MAX_LINHAS}`)
}

/**
 * O que o knip achou em src/ e no package.json. Hooks, travas e scripts do template ficam de fora: o
 * knip não vê quem os chama.
 * @param {{ issues: Achado[] }} relatorio
 */
export function semUso({ issues }) {
  const doSrc = issues.filter(({ file }) => file.startsWith('src/') && !GERADOS.test(file))
  const nomes = (/** @type {Item[] | undefined} */ itens) => (itens ?? []).map(({ name }) => name)
  return {
    arquivos: doSrc.filter(({ files }) => files?.length).map(({ file }) => file),
    exports: doSrc
      .map(({ file, exports, types }) => ({ file, itens: [...nomes(exports), ...nomes(types)] }))
      .filter(({ itens }) => itens.length > 0)
      .map(({ file, itens }) => `${file}: ${itens.join(', ')}`),
    pacotes: issues.flatMap((item) => [
      ...nomes(item.dependencies),
      ...nomes(item.devDependencies),
    ]),
  }
}

function rodarKnip() {
  const args = ['--silent', 'dlx', KNIP, '--no-exit-code', '--no-progress', '--reporter', 'json']
  const { stdout } = spawnSync('pnpm', args, { encoding: 'utf8', timeout: 60_000 })
  try {
    return semUso(JSON.parse(stdout))
  } catch {
    return null
  }
}

/** Linhas do código e do README que ainda falam do MVP ou de uma spec pelo número. */
function mencoes() {
  const codigo = existsSync('src')
    ? readdirSync('src', { recursive: true, encoding: 'utf8' })
        .map((nome) => `src/${nome.replaceAll('\\', '/')}`)
        .filter((rel) => /\.(ts|tsx|css)$/.test(rel) && !GERADOS.test(rel))
    : []
  return [...codigo.sort(), 'README.md'].flatMap((rel) =>
    ler(rel)
      .split('\n')
      .flatMap((linha, i) =>
        MENCAO.test(linha) ? [`${rel}:${i + 1} ${linha.trim().slice(0, 90)}`] : [],
      ),
  )
}

/** A lista "Feito à mão por enquanto" do mvp.md, sem o texto de exemplo do modelo. */
function tarefasManuais() {
  const secao = ler(MVP).split(/^## Feito à mão por enquanto\s*$/m)[1] ?? ''
  return (secao.split(/^## /m)[0] ?? '').replace(/^- \[(?![ x]\]).*$/gm, '').trim()
}

/** @param {string[]} numeros */
function aplicar(numeros) {
  const pendentes = execFileSync('git', ['status', '--porcelain', '--', 'doc/produto'], {
    encoding: 'utf8',
  })
  if (pendentes.trim())
    sair('há mudança sem commit em doc/produto/. Faça o commit antes: o git é a única cópia.')

  const manuais = tarefasManuais()
  if (manuais && existsSync(ROADMAP))
    writeFileSync(
      ROADMAP,
      `${ler(ROADMAP).trimEnd()}\n\n## Feito à mão por enquanto\n\n${manuais}\n`,
    )
  else if (manuais)
    sair(`${ROADMAP} não existe, e a lista "Feito à mão" se perderia. Crie-o antes.`)

  // A trava check-produto pede uma linha nova aqui quando o mvp.md muda.
  const hoje = new Date().toISOString().slice(0, 10)
  const linha = `| ${hoje} | MVP | entregue | specs ${numeros.join(', ')} concluídas; os arquivos dele ficam no git |`
  const cabecalho = '| Data | Funcionalidade | Decisão | Motivo |\n| --- | --- | --- | --- |\n'
  const decisoes = ler(DECISOES) || `# Decisões de produto\n\n${cabecalho}`
  writeFileSync(
    DECISOES,
    decisoes.replace(/^\|(?: *-+ *\|){4} *\n/m, (separador) => `${separador}${linha}\n`),
  )

  if (existsSync(PROGRESSO))
    writeFileSync(
      PROGRESSO,
      ler(PROGRESSO)
        .replace(/^- Fase:.*mvp.*$/im, '- Fase: entregue, em evolução')
        .replace(
          /^- Próximo passo:.*mvp.*$/im,
          '- Próximo passo: abrir o PR para a dev; depois, /briefing <ideia>',
        ),
    )

  for (const rel of SAEM) rmSync(rel, { force: true })
}

function principal() {
  const args = process.argv.slice(2)
  const numeros = ordemDoMvp()
  if (!existsSync(MVP)) {
    console.log(`Nada a limpar: ${MVP} não existe.`)
    return
  }
  const abertas = numeros.filter((numero) => acharSpec(numero)?.status !== 'concluída')
  if (numeros.length === 0) sair(`${MVP} não lista nenhuma spec.`)
  if (abertas.length > 0) sair(`o MVP ainda não acabou. Falta concluir: ${abertas.join(', ')}.`)

  const saem = SAEM.filter((rel) => existsSync(rel))
  if (args.includes('--aplicar')) {
    aplicar(numeros)
    console.log(`Apagado: ${saem.join(', ')}. Registrado em ${DECISOES}.`)
    console.log('Commit: chore: limpa os arquivos do MVP')
    return
  }

  mostrar('Sai com --aplicar:', saem)
  mostrar('Revise à mão, texto que cita o MVP ou uma spec:', mencoes())
  if (!args.includes('--sem-knip')) {
    const achados = rodarKnip()
    if (achados) {
      mostrar('Confira, arquivo que ninguém importa:', achados.arquivos)
      mostrar('Confira, export que ninguém usa:', achados.exports)
      mostrar('Confira, pacote que ninguém importa:', achados.pacotes)
    } else console.log('\nO knip não rodou (sem rede?). O código sem uso não foi conferido.')
  }
  console.log('\nNada foi gravado. Para apagar os arquivos do MVP: pnpm mvp:limpar --aplicar')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) principal()
