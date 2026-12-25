// Diz o que o /auditar precisa ler, para o agente só abrir quando há o que ver.
//   node .claude/skills/auditar/scripts/alcance.mjs [base]           o que nenhum revisor leu ainda
//   node .claude/skills/auditar/scripts/alcance.mjs producao         o que é sensível e vai para produção
//   node .claude/skills/auditar/scripts/alcance.mjs producao tudo    tudo o que é sensível, mudado ou não
// O commit que fecha a spec traz "Revisado: <base>..<fim>", a linha que o revisor devolveu.
import { existsSync, readFileSync } from 'node:fs'

import { git as rodarGit, lerTravas } from '../../../../scripts/travas/nucleo.mjs'
import { CONCLUIDAS } from '../../implementar/scripts/specs.mjs'

const raiz = process.cwd()
const { branchDeTrabalho, branchDeProducao } = lerTravas(raiz)
const git = (...args) => rodarGit(raiz, ['-c', 'core.quotePath=false', ...args])
const linhas = (...args) => (git(...args) ?? '').split('\n').filter(Boolean)
const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}

const [pedido = branchDeTrabalho, extra] = process.argv.slice(2)
const alvo = pedido.normalize('NFC')
const producao = alvo === 'producao' || alvo === 'produção'
if (!producao && !/^\w[\w./-]*$/.test(alvo)) sair('Uso: alcance.mjs [base | producao [tudo]]')
if (extra && !(producao && extra === 'tudo')) sair('Uso: alcance.mjs [base | producao [tudo]]')

/** O commit da branch. A cópia local pode estar atrás da do GitHub: vale a mais nova. */
function ponta(branch) {
  const hash = (nome) => git('rev-parse', '--verify', '--quiet', `${nome}^{commit}`)?.trim()
  const local = hash(branch)
  const remota = hash(`origin/${branch}`)
  if (!local && !remota) sair(`A branch ${branch} não existe. Rode git fetch.`)
  const atrasada = local && remota && git('merge-base', '--is-ancestor', local, remota) !== null
  return atrasada ? remota : (local ?? remota)
}

const curto = (hash) => hash.slice(0, 9)
const atual = git('branch', '--show-current')?.trim() || 'HEAD'

function avisarSemCommit() {
  const nomes = linhas('status', '--porcelain', '--untracked-files=all').map((linha) =>
    linha.slice(3).split(' -> ').pop(),
  )
  if (nomes.length === 0) return
  const resto = nomes.length > 5 ? ` e mais ${nomes.length - 5}` : ''
  console.log(`Aviso: sem commit, fora desta auditoria: ${nomes.slice(0, 5).join(', ')}${resto}.`)
}

/** Texto do dono, imagem e arquivo gerado: não há regra de código para conferir neles. */
const FORA =
  /^(PROGRESS\.md$|pnpm-lock\.yaml$|doc\/(produto|specs)\/|src\/styled-system\/)|\/database\.types\.ts$|\.(png|jpe?g|webp|ico|svg)$/

function porRevisao() {
  const base = git('merge-base', ponta(alvo), 'HEAD')?.trim()
  if (!base) sair(`A branch atual não tem commit em comum com ${alvo}.`)
  const commits = linhas('rev-list', `${base}..HEAD`)
  const revisados = new Set(
    linhas('log', '--format=%B', `${base}..HEAD`)
      .map((linha) => /^Revisado: `?([0-9a-f]{7,40})\.\.([0-9a-f]{7,40})`?$/.exec(linha.trim()))
      .filter(Boolean)
      .flatMap(([, inicio, fim]) => linhas('rev-list', `${inicio}..${fim}`)),
  )
  const novos = commits.filter((commit) => !revisados.has(commit))
  console.log(`Branch ${atual} contra ${alvo}. Base: ${curto(base)}`)
  console.log(`Commits: ${commits.length}, e o revisor já leu ${commits.length - novos.length}.`)

  const noDiff = new Set(linhas('diff', '--name-only', '--no-renames', base, 'HEAD'))
  // -c: num merge, só o arquivo que difere dos dois lados, ou seja, o conflito resolvido à mão.
  const mudados =
    novos.length > 0
      ? linhas('show', '-c', '--no-renames', '--format=', '--name-only', ...novos)
      : []
  const ler = [...new Set(mudados)].filter((rel) => noDiff.has(rel) && !FORA.test(rel)).sort()
  if (ler.length === 0) return console.log('Nada para ler.')
  console.log(`Ler, com git diff ${curto(base)} HEAD -- <arquivo>:\n- ${ler.join('\n- ')}`)
}

const CAMINHOS = [
  ['rota', /^src\/app\/(.*\/)?route\.tsx?$/],
  ['pagamento', /^src\/.*(pagamento|checkout|assinatura|cobranca|webhook|payment|billing)/i],
  ['login', /^src\/proxy\.ts$|^src\/.*(auth|login|entrar|cadastro|senha|sessao|session)/i],
  ['variável', /^src\/env[^/]*\.ts$|^\.env\.example$|^next\.config\.\w+$|security-headers\.ts$/],
]
// modulo:supabase
CAMINHOS.unshift([
  'banco',
  /^supabase\/(migrations|functions)\/|^supabase\/config|^src\/@supabase\//,
])
// /modulo:supabase
const CONTEUDO = [
  ['rota', /['"]use server['"]/],
  ['login', /\.auth\.|\b(cookies|headers)\(\)/],
  ['servidor', /['"]server-only['"]|env\.server|\.(rpc|storage)\b|dangerouslySetInnerHTML/],
]

/** Tipo sensível do arquivo, ou undefined. `antes` pega a proteção que a mudança tirou. */
function tipoDe({ rel, criado, antes }) {
  if (/\.test\.tsx?$|\/database\.types\.ts$|^src\/styled-system\//.test(rel)) return undefined
  // Rota vem antes: route.ts de webhook é rota e pagamento, e o roteiro manda checar os dois.
  const caminho = CAMINHOS.find(([, padrao]) => padrao.test(rel))
  if (caminho) return caminho[0]
  if (!/^src\/.*\.tsx?$/.test(rel)) return undefined
  // Página nova pode ter ficado fora da lista de rotas protegidas.
  if (criado && /^src\/app\/(.*\/)?page\.tsx$/.test(rel)) return 'rota'
  const texto = `${existsSync(rel) ? readFileSync(rel, 'utf8') : ''}\n${antes}`
  return CONTEUDO.find(([, padrao]) => padrao.test(texto))?.[0]
}

function pacotesNovos(base) {
  const nomes = (texto) => Object.keys(JSON.parse(texto ?? '{}').dependencies ?? {})
  const antigos = new Set(nomes(git('show', `${base}:package.json`)))
  return nomes(git('show', 'HEAD:package.json')).filter((nome) => !antigos.has(nome))
}

function mudadosDesde(base) {
  return linhas('diff', '--name-status', '--no-renames', base, 'HEAD').map((linha) => {
    const [status, rel] = linha.split('\t')
    const criado = status === 'A'
    return { rel, criado, antes: criado ? '' : (git('show', `${base}:${rel}`) ?? '') }
  })
}

function porSeguranca() {
  if (atual !== branchDeTrabalho)
    sair(
      `A ${branchDeProducao} só recebe a ${branchDeTrabalho}. Rode git switch ${branchDeTrabalho}.`,
    )
  if (ponta(atual) !== git('rev-parse', 'HEAD')?.trim())
    console.log(`Aviso: a ${atual} daqui está atrás da do GitHub. Rode git pull e repita.`)
  const base = ponta(branchDeProducao)
  // Nenhuma spec entregue em produção: é a primeira vez, e nada passou por esta conferência.
  const primeira = linhas('ls-tree', '--name-only', base, `${CONCLUIDAS}/`).length === 0
  const tudo = primeira || extra === 'tudo'
  const arquivos = tudo
    ? linhas('ls-files').map((rel) => ({ rel, criado: true, antes: '' }))
    : mudadosDesde(base)

  const porTipo = new Map()
  for (const arquivo of arquivos) {
    const tipo = tipoDe(arquivo)
    if (tipo) porTipo.set(tipo, [...(porTipo.get(tipo) ?? []), arquivo.rel])
  }
  const pacotes = tudo ? [] : pacotesNovos(base)
  if (pacotes.length > 0) porTipo.set('pacote novo', pacotes)

  console.log(`Segurança da ${atual} contra ${branchDeProducao}. Base: ${curto(base)}`)
  if (porTipo.size === 0) return console.log('Nada para ler: nenhum arquivo sensível mudou.')
  console.log(
    tudo
      ? `Ler cada arquivo inteiro (${primeira ? 'primeiro lançamento' : 'pedido do dono'}):`
      : `Ler, com git diff ${curto(base)} HEAD -- <arquivo>:`,
  )
  for (const [tipo, lista] of porTipo) console.log(`${tipo}:\n- ${lista.join('\n- ')}`)
}

avisarSemCommit()
if (producao) porSeguranca()
else porRevisao()
