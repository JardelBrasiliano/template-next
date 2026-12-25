// Atualiza o projeto para uma versão nova do template, sem mexer no que é do projeto.
//
//   pnpm template:atualizar [X.Y.Z] [--dry-run] [--base=<tag ou commit>] [--origem=<dono/repo>]
//
// 1. Clona o template numa pasta temporária e extrai a versão de destino (a última, se não pedir).
// 2. Roda a função `atualizar` da versão de destino, não a deste arquivo: as migrações novas estão
//    nela. A assinatura de `atualizar` não muda entre versões.
// 3. Extrai a versão base (a de .projeto.json) e a de destino, e passa as duas pelo configurar.mjs
//    com o nome e os módulos do projeto. Módulo desligado não volta, e o nome não vira diferença.
// 4. Cada arquivo segue o grupo dele em doc/template/manifesto.json.
// 5. Grava a versão nova em .projeto.json. Não faz commit nem push.
import { execFileSync } from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { classificar, lerManifesto, MANIFESTO } from './travas/manifesto.mjs'
import { CHANGELOG, ehTemplate, PROJETO } from './travas/regras.mjs'

const MAIOR_BUFFER = 256 * 1024 * 1024
const VERSAO = /^v?(\d+)\.(\d+)\.(\d+)$/

/** Recusa com mensagem para o dono: sai sem rastro de pilha. */
class Recusa extends Error {}
const recusar = (/** @type {string} */ mensagem) => {
  throw new Recusa(mensagem)
}

/** @param {string[]} args @param {{ cwd?: string, input?: Buffer }} [opcoes] */
const git = (args, opcoes = {}) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
    maxBuffer: MAIOR_BUFFER,
    ...opcoes,
  })

/** @param {string} versao @returns {number[] | null} */
const partes = (versao) => VERSAO.exec(versao)?.slice(1).map(Number) ?? null

/**
 * Ordem de duas versões X.Y.Z, com ou sem `v`: negativo se `a` vem antes.
 * @param {string} a
 * @param {string} b
 */
export function compararVersoes(a, b) {
  const [x, y] = [partes(a) ?? [0, 0, 0], partes(b) ?? [0, 0, 0]]
  for (let i = 0; i < 3; i += 1) {
    const diferenca = Number(x[i]) - Number(y[i])
    if (diferenca !== 0) return diferenca
  }
  return 0
}

const semV = (/** @type {string} */ versao) => versao.replace(/^v/, '')

/** Extrai a árvore de um ref, sem .git. @param {string} repo @param {string} ref @param {string} pasta */
function extrair(repo, ref, pasta) {
  let tar
  try {
    tar = execFileSync('git', ['-C', repo, 'archive', '--format=tar', ref], {
      maxBuffer: MAIOR_BUFFER,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {
    recusar(`o template não tem ${ref}.`)
  }
  mkdirSync(pasta, { recursive: true })
  execFileSync('tar', ['-x', '-C', pasta], { input: tar })
}

/**
 * Deixa a cópia como o /configurar deixou o projeto: o configurar.mjs dela, com o nome e os módulos
 * do projeto, e depois o prettier do projeto, que o /configurar também roda. Sem o prettier, arquivo
 * que o dono não tocou pareceria mudado, e o merge acusaria conflito falso.
 * @param {string} pasta
 * @param {Record<string, unknown>} projeto
 * @param {string} raiz pasta do projeto, de onde vem o prettier
 */
function normalizar(pasta, projeto, raiz) {
  const modulos = join(pasta, 'modules')
  const opcoes = existsSync(modulos)
    ? readdirSync(modulos)
        .filter((nome) => existsSync(join(modulos, nome, 'module.json')))
        .flatMap((nome) => {
          const { chave } = JSON.parse(readFileSync(join(modulos, nome, 'module.json'), 'utf8'))
          return typeof projeto[chave] === 'boolean' ? [`--${nome}=${projeto[chave]}`] : []
        })
    : []
  execFileSync(
    process.execPath,
    [join(pasta, 'scripts/configurar.mjs'), `--nome=${projeto.nome}`, ...opcoes, '--sem-instalar'],
    { cwd: pasta, stdio: 'pipe', env: { ...process.env, CONFIGURAR_RAIZ: pasta } },
  )
  const prettier = join(raiz, 'node_modules/prettier/bin/prettier.cjs')
  if (!existsSync(prettier))
    recusar('falta o prettier do projeto: rode pnpm install e tente de novo.')
  execFileSync(process.execPath, [prettier, '--write', '--log-level', 'silent', '.'], {
    cwd: pasta,
    stdio: 'pipe',
  })
}

/** Arquivos de uma pasta, relativos a ela, com `/`. @param {string} pasta @returns {string[]} */
function listar(pasta) {
  return readdirSync(pasta, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile())
    .map((item) => relative(pasta, join(item.parentPath, item.name)).split(sep).join('/'))
    .filter((rel) => !rel.startsWith('.git/') && !rel.startsWith('node_modules/'))
}

/** @param {string} pasta @param {string} rel @returns {Buffer | null} */
const ler = (pasta, rel) =>
  existsSync(join(pasta, rel)) && statSync(join(pasta, rel)).isFile()
    ? readFileSync(join(pasta, rel))
    : null

/** @param {Buffer | null} a @param {Buffer | null} b */
const igual = (a, b) => (a === null || b === null ? a === b : a.equals(b))
const binario = (/** @type {Buffer | null} */ conteudo) => conteudo?.includes(0) ?? false

/**
 * Merge de 3 vias com o `git merge-file`. Devolve o texto, com marcadores onde os dois lados
 * mudaram o mesmo trecho, e quantos conflitos sobraram.
 * @param {string} pasta temporária
 * @param {{ local: Buffer, base: Buffer, novo: Buffer }} lados
 * @param {[string, string, string]} rotulos
 */
function mesclar(pasta, { local, base, novo }, rotulos) {
  mkdirSync(pasta, { recursive: true })
  const [a, b, c] = ['local', 'base', 'novo'].map((nome) => join(pasta, nome))
  writeFileSync(String(a), local)
  writeFileSync(String(b), base)
  writeFileSync(String(c), novo)
  const args = ['merge-file', '-p', ...rotulos.flatMap((rotulo) => ['-L', rotulo]), a, b, c]
  try {
    return {
      texto: execFileSync('git', /** @type {string[]} */ (args), { maxBuffer: MAIOR_BUFFER }),
      conflitos: 0,
    }
  } catch (erro) {
    const { status, stdout } = /** @type {{ status: number, stdout: Buffer }} */ (erro)
    if (status > 0 && status < 128) return { texto: stdout, conflitos: status }
    throw erro
  }
}

/**
 * O que mudou no package.json do template e ainda não está no projeto. Não é aplicado: dependência
 * e script mexem no lockfile e no CI, e o dono decide.
 * @param {Buffer | null} base
 * @param {Buffer | null} novo
 * @param {Buffer | null} local
 */
function diferencasDoPacote(base, novo, local) {
  const json = (/** @type {Buffer | null} */ conteudo) => {
    try {
      return JSON.parse(conteudo?.toString() ?? '{}')
    } catch {
      return {}
    }
  }
  const [b, n, l] = [json(base), json(novo), json(local)]
  /** @type {string[]} */
  const linhas = []
  for (const campo of ['scripts', 'dependencies', 'devDependencies', 'engines']) {
    const nomes = new Set([...Object.keys(b[campo] ?? {}), ...Object.keys(n[campo] ?? {})])
    for (const nome of [...nomes].sort()) {
      const [antes, depois, agora] = [b[campo]?.[nome], n[campo]?.[nome], l[campo]?.[nome]]
      if (antes === depois || agora === depois) continue
      linhas.push(
        `${campo}.${nome}: ${antes ?? '(nada)'} → ${depois ?? '(sai)'}, no projeto ${agora ?? '(ausente)'}`,
      )
    }
  }
  if (b.packageManager !== n.packageManager && l.packageManager !== n.packageManager)
    linhas.push(`packageManager: ${b.packageManager} → ${n.packageManager}`)
  return linhas
}

/**
 * O endereço que um arquivo de src/app atende. Grupo `(x)` some, e o nome do parâmetro não conta: o
 * Next recusa `[id]` e `[slug]` no mesmo lugar. `null` se o arquivo não é page nem route.
 * @param {string} rel
 */
export function rotaDoArquivo(rel) {
  const caminho = /^src\/app\/(.*\/)?(?:page|route)\.[jt]sx?$/.exec(rel)
  if (!caminho) return null
  const segmentos = (caminho[1] ?? '')
    .split('/')
    .filter((parte) => parte && !/^\([^.)][^)]*\)$/.test(parte))
    .map((parte) => parte.replace(/[\w-]+(?=\]+$)/, 'parametro'))
  return `/${segmentos.join('/')}`
}

/**
 * As rotas atendidas por mais de um arquivo: o Next não compila assim.
 * @param {Iterable<string>} arquivos
 * @returns {[string, string[]][]}
 */
function rotasRepetidas(arquivos) {
  /** @type {Map<string, string[]>} */
  const porRota = new Map()
  for (const rel of arquivos) {
    const rota = rotaDoArquivo(rel)
    if (rota) porRota.set(rota, [...(porRota.get(rota) ?? []), rel])
  }
  return [...porRota].filter(([, donos]) => donos.length > 1)
}

/** @param {string} spec caminho de uma spec.md */
const concluida = (spec) =>
  existsSync(spec) &&
  /^status:\s*(.+)$/m.exec(readFileSync(spec, 'utf8'))?.[1].trim().normalize('NFC') ===
    'concluída'.normalize('NFC')

/**
 * Leva para doc/specs/concluidas/ a spec concluída que ficou em doc/specs/, de antes da pasta.
 * @param {string} raiz
 * @param {boolean} simular
 */
function moverSpecsConcluidas(raiz, simular) {
  const pasta = join(raiz, 'doc/specs')
  if (!existsSync(pasta)) return []
  const movidas = readdirSync(pasta).filter(
    (nome) => /^\d{3}-/.test(nome) && concluida(join(pasta, nome, 'spec.md')),
  )
  if (!simular && movidas.length > 0) {
    mkdirSync(join(pasta, 'concluidas'), { recursive: true })
    for (const nome of movidas) {
      git(['mv', `doc/specs/${nome}`, `doc/specs/concluidas/${nome}`], { cwd: raiz })
    }
  }
  return movidas
}

/**
 * Apaga o plano.md das specs concluídas; o das abertas fica. Olha as duas pastas porque, na
 * simulação, a spec ainda não foi movida. Só o que está no git sai: o histórico é a única cópia.
 * @param {string} raiz
 * @param {boolean} simular
 */
function apagarPlanosConcluidos(raiz, simular) {
  const planos = git(['ls-files', '-z', '--', 'doc/specs'], { cwd: raiz })
    .split('\0')
    .filter((rel) => /^doc\/specs\/(concluidas\/)?\d{3}-[^/]+\/plano\.md$/.test(rel))
    .filter((rel) => concluida(join(raiz, dirname(rel), 'spec.md')))
  // -f: o git recusa apagar o que o git mv acabou de mover. Nada se perde, porque o atualizador não
  // roda com arquivo sem commit.
  if (!simular && planos.length > 0) git(['rm', '-qf', '--', ...planos], { cwd: raiz })
  return planos.map((rel) => rel.split('/').at(-2) ?? rel)
}

/** Passos que a troca de arquivos não resolve. Rodam quando base < versao <= destino. */
const MIGRACOES = [
  {
    versao: '1.0.0',
    descricao: 'spec concluída vai para doc/specs/concluidas/',
    aplicar: moverSpecsConcluidas,
  },
  {
    versao: '1.0.0',
    descricao: 'plano.md de spec concluída sai do repositório',
    aplicar: apagarPlanosConcluidos,
  },
]

/**
 * As seções do CHANGELOG depois da base, até o destino.
 * @param {string} texto
 * @param {string} base
 * @param {string} destino
 */
function novidades(texto, base, destino) {
  return texto
    .split(/^(?=## \[)/m)
    .filter((secao) => {
      const versao = /^## \[(\d+\.\d+\.\d+)\]/.exec(secao)?.[1]
      return versao && compararVersoes(versao, base) > 0 && compararVersoes(versao, destino) <= 0
    })
    .map((secao) => secao.trim())
}

/**
 * Aplica no projeto a diferença entre duas versões do template. É chamada pelo atualizador da
 * versão antiga, por isso a assinatura não muda.
 * @param {{
 *   raiz: string, repo: string, temp: string, origem: string, simular: boolean,
 *   base: { ref: string, versao: string }, destino: { ref: string, versao: string }
 * }} opcoes `repo` é o clone do template; `temp`, uma pasta descartável
 * @returns {Promise<{ conflitos: number }>}
 */
export async function atualizar({ raiz, repo, temp, origem, simular, base, destino }) {
  const projeto = JSON.parse(readFileSync(join(raiz, PROJETO), 'utf8'))
  const pastaBase = join(temp, 'base')
  const pastaNova = join(temp, 'nova')
  extrair(repo, base.ref, pastaBase)
  extrair(repo, destino.ref, pastaNova)
  normalizar(pastaBase, projeto, raiz)
  normalizar(pastaNova, projeto, raiz)

  const regras = lerManifesto(readFileSync(join(pastaNova, MANIFESTO), 'utf8'))
  const doProjeto = git(['ls-files', '-z'], { cwd: raiz }).split('\0').filter(Boolean)
  const todos = [...new Set([...listar(pastaBase), ...listar(pastaNova), ...doProjeto])].sort()
  const rotulos = /** @type {[string, string, string]} */ ([
    'projeto',
    `template ${base.versao}`,
    `template ${destino.versao}`,
  ])

  /** @type {[string, string][]} */
  const linhas = []
  let conflitos = 0
  // O que o projeto terá no fim. Na simulação o disco não muda, e a conferência das rotas usa isto.
  const noFim = new Set(doProjeto.filter((rel) => ler(raiz, rel) !== null))
  const escrever = (/** @type {string} */ rel, /** @type {Buffer} */ conteudo) => {
    noFim.add(rel)
    if (simular) return
    mkdirSync(dirname(join(raiz, rel)), { recursive: true })
    writeFileSync(join(raiz, rel), conteudo)
    chmodSync(join(raiz, rel), statSync(join(pastaNova, rel)).mode)
  }

  for (const rel of todos) {
    const grupo = classificar(regras, rel) ?? 'projeto'
    if (grupo === 'projeto' || grupo === 'relatorio') continue
    const [antes, novo, local] = [ler(pastaBase, rel), ler(pastaNova, rel), ler(raiz, rel)]
    if (igual(novo, local) || igual(antes, novo)) continue

    // Semente em que o projeto mexeu, ou que ele apagou, fica como está. A intocada segue adiante e é
    // trocada como arquivo do template: a versão velha poderia brigar com a nova, como duas páginas
    // para a mesma rota.
    if (grupo === 'semente' && !igual(local, antes)) {
      if (local !== null && antes !== null)
        linhas.push(['mantido', `${rel}: você mudou e o template também; ficou o seu`])
      continue
    }
    if (igual(local, antes)) {
      if (novo === null) {
        noFim.delete(rel)
        if (!simular) rmSync(join(raiz, rel))
        linhas.push(['apagado', rel])
      } else {
        escrever(rel, novo)
        linhas.push([local === null ? 'criado' : 'atualizado', rel])
      }
      continue
    }
    if (local === null) {
      linhas.push(['mantido', `${rel}: você apagou e o template mudou; não foi recriado`])
      continue
    }
    if (novo === null) {
      linhas.push(['mantido', `${rel}: o template apagou e você mudou; ficou o seu`])
      continue
    }
    if (binario(antes) || binario(novo) || binario(local)) {
      conflitos += 1
      linhas.push(['CONFLITO', `${rel}: binário mudou nos dois lados; ficou o seu`])
      continue
    }
    const mescla = mesclar(
      join(temp, 'mescla'),
      { local, base: antes ?? Buffer.alloc(0), novo },
      rotulos,
    )
    if (!simular) writeFileSync(join(raiz, rel), mescla.texto)
    conflitos += mescla.conflitos
    linhas.push([mescla.conflitos > 0 ? 'CONFLITO' : 'mesclado', rel])
  }

  for (const migracao of MIGRACOES) {
    if (compararVersoes(migracao.versao, base.versao) <= 0) continue
    if (compararVersoes(migracao.versao, destino.versao) > 0) continue
    const feitos = migracao.aplicar(raiz, simular)
    if (feitos.length > 0)
      linhas.push(['migração', `${migracao.versao}: ${migracao.descricao} (${feitos.join(', ')})`])
  }

  for (const [rota, donos] of rotasRepetidas(noFim)) {
    conflitos += 1
    linhas.push(['CONFLITO', `${donos.join(' e ')}: atendem a mesma rota, ${rota}; deixe só um`])
  }

  const pacote = diferencasDoPacote(
    ler(pastaBase, 'package.json'),
    ler(pastaNova, 'package.json'),
    ler(raiz, 'package.json'),
  )

  if (!simular) {
    projeto.template = { ...projeto.template, origem, versao: destino.versao }
    writeFileSync(join(raiz, PROJETO), `${JSON.stringify(projeto, null, 2)}\n`)
  }

  const largura = Math.max(0, ...linhas.map(([tipo]) => tipo.length))
  console.log(
    `Template: ${base.versao} → ${destino.versao}${simular ? ' (simulação, nada foi gravado)' : ''}`,
  )
  for (const [tipo, texto] of linhas) console.log(`  ${tipo.padEnd(largura)}  ${texto}`)
  if (linhas.length === 0) console.log('  nenhum arquivo do template mudou no projeto')
  if (pacote.length > 0) {
    console.log('\npackage.json, para aplicar à mão e rodar pnpm install:')
    for (const linha of pacote) console.log(`  ${linha}`)
  }
  const changelog = ler(pastaNova, CHANGELOG)?.toString() ?? ''
  const secoes = novidades(changelog, base.versao, destino.versao)
  if (secoes.length > 0) console.log(`\nO que mudou (${CHANGELOG}):\n\n${secoes.join('\n\n')}`)
  console.log(
    `\nPróximo passo: ${conflitos > 0 ? 'resolva os conflitos (os de texto têm <<<<<<<), ' : ''}rode pnpm install, ` +
      `pnpm lint, pnpm typecheck e pnpm test, e faça o commit: ` +
      `chore: atualiza o template para ${destino.versao}`,
  )
  return { conflitos }
}

/** Endereço para o git clone: `dono/repo` vira GitHub; caminho que existe fica local. */
function enderecoDoClone(/** @type {string} */ origem, /** @type {string} */ raiz) {
  if (existsSync(resolve(raiz, origem))) return resolve(raiz, origem)
  if (/^[\w.-]+\/[\w.-]+$/.test(origem)) return `https://github.com/${origem}.git`
  return origem
}

async function principal() {
  const args = process.argv.slice(2)
  const simular = args.includes('--dry-run')
  const opcao = (/** @type {string} */ nome) =>
    args.find((item) => item.startsWith(`--${nome}=`))?.slice(nome.length + 3)
  const pedida = args.find((item) => !item.startsWith('--'))
  const raiz = process.cwd()

  if (!existsSync(join(raiz, PROJETO)))
    recusar('rode na raiz do projeto, onde está o .projeto.json.')
  const texto = readFileSync(join(raiz, PROJETO), 'utf8')
  if (ehTemplate(texto)) recusar('este repositório é o próprio template: não há o que atualizar.')
  const projeto = JSON.parse(texto)
  const origem =
    opcao('origem') ??
    projeto.template?.origem ??
    recusar('o .projeto.json não diz de onde veio o template. Use --origem=<dono/repo>.')
  const refBase = opcao('base')
  const versaoBase = refBase
    ? partes(refBase)
      ? semV(refBase)
      : '0.0.0'
    : (projeto.template?.versao ??
      recusar(
        'o .projeto.json não diz a versão do template. Use --base=<tag ou commit> em que o projeto nasceu.',
      ))
  if (pedida && !partes(pedida)) recusar(`${pedida} não é uma versão X.Y.Z.`)

  if (!simular) {
    if (git(['status', '--porcelain'], { cwd: raiz }).trim())
      recusar('há arquivo sem commit. Faça o commit ou guarde com git stash, e rode de novo.')
    const branch = git(['branch', '--show-current'], { cwd: raiz }).trim()
    const travas = join(raiz, '.claude/travas/travas.json')
    const protegidas = existsSync(travas)
      ? (JSON.parse(readFileSync(travas, 'utf8')).branchesProtegidas ?? [])
      : ['main', 'dev']
    if (protegidas.includes(branch))
      recusar(
        `na ${branch} não. Crie uma branch a partir da dev: git switch -c chore/atualiza-template.`,
      )
  }

  const temp = mkdtempSync(join(tmpdir(), 'atualizar-template-'))
  try {
    const repo = join(temp, 'repo')
    try {
      git(['clone', '--quiet', '--no-checkout', enderecoDoClone(origem, raiz), repo])
    } catch {
      recusar(`não deu para clonar ${origem}. Confira a rede e o acesso (gh auth status).`)
    }
    const tags = git(['-C', repo, 'tag', '--list', 'v*'])
      .split('\n')
      .filter((tag) => partes(tag))
      .sort(compararVersoes)
    const versaoDestino = pedida
      ? semV(pedida)
      : (tags.at(-1)?.replace(/^v/, '') ?? recusar('o template ainda não tem versão (tag vX.Y.Z).'))
    if (!tags.includes(`v${versaoDestino}`))
      recusar(`o template não tem a versão ${versaoDestino}.`)
    if (!refBase && compararVersoes(versaoDestino, versaoBase) <= 0) {
      console.log(`O projeto já está na versão ${versaoBase} do template.`)
      return
    }

    const codigo = join(temp, 'codigo')
    extrair(repo, `v${versaoDestino}`, codigo)
    const script = join(codigo, 'scripts/atualizar-template.mjs')
    if (!existsSync(script)) recusar(`a versão ${versaoDestino} não tem o atualizador.`)
    const { atualizar: daVersaoNova } = await import(pathToFileURL(script).href)
    const { conflitos } = await daVersaoNova({
      raiz,
      repo,
      temp,
      origem,
      simular,
      base: { ref: refBase ?? `v${versaoBase}`, versao: versaoBase },
      destino: { ref: `v${versaoDestino}`, versao: versaoDestino },
    })
    if (conflitos > 0 && !simular) process.exitCode = 1
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

const chamado = process.argv[1] ? realpathSync(process.argv[1]) : ''
if (chamado === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    await principal()
  } catch (erro) {
    if (!(erro instanceof Recusa)) throw erro
    console.error(`template:atualizar: ${erro.message}`)
    process.exitCode = 1
  }
}
