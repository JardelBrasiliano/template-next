// Liga e desliga os módulos do template e troca o nome do projeto. Node puro e determinístico.
//
//   node scripts/configurar.mjs --nome=meu-app --supabase=false --responsivo=true \
//     --adr-rigido=true --e2e=false [--dry-run] [--sem-instalar]
//
// Cada módulo declara em modules/<nome>/module.json o que é dele. Em arquivos de texto, o trecho do
// módulo fica entre um comentário com `modulo:<nome>` e outro com `/modulo:<nome>`, e uma linha só
// (linha de tabela) leva `linha:<nome>` no fim. Desligar apaga arquivos e trechos.
//
// Religar só é possível no módulo com "religavel": true, que guarda tudo na pasta dele:
//   files/      o que entra ao ligar, por cima do que houver no mesmo caminho
//   encaixes/   a versão vazia do arquivo que o app importa sempre; volta ao desligar
//   "trechos"   linhas que entram no fim de um arquivo comum, como o .env.example
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = process.env.CONFIGURAR_RAIZ ?? join(dirname(fileURLToPath(import.meta.url)), '..')
const PASTAS_FORA = new Set([
  'node_modules',
  '.git',
  '.next',
  'styled-system',
  'coverage',
  'estado',
  '.temp',
  '.branches',
])
// Estes arquivos falam dos marcadores e do texto de nome: não são alterados.
const ARQUIVOS_FORA = new Set([
  'scripts/configurar.mjs',
  'tests/configurar.test.ts',
  'pnpm-lock.yaml',
])
const TEXTO =
  /\.(md|ts|tsx|mts|mjs|cjs|css|sql|ya?ml|sh|json|jsonc)$|^\.gitignore$|^\.env\.example$|^pre-commit$|^commit-msg$|^LICENSE$|^\.prettierignore$/
const NOME_MARCADO = '[NOME_DO_PROJETO]'
const NOME_DO_TEMPLATE = 'template-next'

const mudancas = []
const argumentos = process.argv.slice(2)
const simular = argumentos.includes('--dry-run')
const semInstalar = argumentos.includes('--sem-instalar')

function falhar(mensagem) {
  console.error(`configurar: ${mensagem}`)
  process.exit(1)
}

const caminho = (rel) => join(RAIZ, rel)
const ler = (rel) => readFileSync(caminho(rel), 'utf8')
const lerJson = (rel) => JSON.parse(ler(rel))

function gravar(rel, conteudo, motivo) {
  if (existsSync(caminho(rel)) && ler(rel) === conteudo) return
  mudancas.push(`altera  ${rel} (${motivo})`)
  if (!simular) writeFileSync(caminho(rel), conteudo)
}

function apagar(rel) {
  if (!existsSync(caminho(rel))) return
  mudancas.push(`apaga   ${rel}`)
  if (!simular) rmSync(caminho(rel), { recursive: true, force: true })
}

function listarTextos(pasta = RAIZ) {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((item) => {
    const inteiro = join(pasta, item.name)
    if (item.isDirectory()) return PASTAS_FORA.has(item.name) ? [] : listarTextos(inteiro)
    const rel = relative(RAIZ, inteiro).split(sep).join('/')
    return TEXTO.test(item.name) && !ARQUIVOS_FORA.has(rel) ? [rel] : []
  })
}

/** Tira de um texto os trechos e as linhas de um módulo. */
function tirarTrechos(texto, modulo, rel) {
  const abre = new RegExp(`^\\s*(<!--|//|#|--)\\s*modulo:${modulo}\\s*(-->)?\\s*$`)
  const fecha = new RegExp(`^\\s*(<!--|//|#|--)\\s*/modulo:${modulo}\\s*(-->)?\\s*$`)
  const linhaSo = new RegExp(`<!--\\s*linha:${modulo}\\s*-->`)
  const saida = []
  let dentro = false
  let mudou = false

  for (const linha of texto.split('\n')) {
    if (!dentro && abre.test(linha)) {
      dentro = true
      mudou = true
    } else if (dentro && fecha.test(linha)) {
      dentro = false
    } else if (linhaSo.test(linha)) {
      mudou = true
    } else if (!dentro) {
      saida.push(linha)
    }
  }

  if (dentro) falhar(`marcador modulo:${modulo} sem fechamento em ${rel}`)
  if (!mudou) return texto
  return `${saida
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd()}\n`
}

function lerOpcoes(modulos) {
  const opcoes = {}
  for (const argumento of argumentos) {
    if (argumento === '--dry-run' || argumento === '--sem-instalar') continue
    const [, chave, valor] = /^--([a-z0-9-]+)=(.*)$/.exec(argumento) ?? []
    if (chave === 'nome') {
      if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(valor)) {
        falhar('--nome usa só minúsculas, números e hífen, começando por letra ou número')
      }
      opcoes.nome = valor
    } else if (chave && modulos[chave]) {
      if (valor !== 'true' && valor !== 'false') falhar(`--${chave} aceita true ou false`)
      opcoes[chave] = valor === 'true'
    } else {
      falhar(`opção desconhecida: ${argumento}`)
    }
  }
  return opcoes
}

/** Copia uma pasta do módulo religável para a raiz do projeto. */
function copiarDoModulo(nome, pasta) {
  const origem = `modules/${nome}/${pasta}`
  if (!existsSync(caminho(origem))) return
  for (const item of readdirSync(caminho(origem), { recursive: true, withFileTypes: true })) {
    if (!item.isFile()) continue
    const inteiro = join(item.parentPath, item.name)
    const rel = relative(caminho(origem), inteiro).split(sep).join('/')
    mudancas.push(`${existsSync(caminho(rel)) ? 'altera ' : 'cria   '} ${rel}`)
  }
  if (!simular) cpSync(caminho(origem), RAIZ, { recursive: true })
}

function porTrechos(nome, modulo) {
  for (const [rel, linhas] of Object.entries(modulo.trechos ?? {})) {
    const texto = tirarTrechos(ler(rel), nome, rel).trimEnd()
    const trecho = [`# modulo:${nome}`, ...linhas, `# /modulo:${nome}`].join('\n')
    gravar(rel, `${texto}\n\n${trecho}\n`, `com ${nome}`)
  }
}

function desligar(nome, modulo) {
  for (const rel of modulo.files) apagar(rel)
  for (const skill of modulo.skills) apagar(`.claude/skills/${skill}`)

  const pacote = lerJson('package.json')
  const tirar = (grupo, itens) => {
    for (const item of Array.isArray(itens) ? itens : Object.keys(itens))
      delete pacote[grupo]?.[item]
  }
  tirar('dependencies', modulo.dependencies)
  tirar('devDependencies', modulo.devDependencies)
  tirar('scripts', modulo.scripts)
  gravar('package.json', `${JSON.stringify(pacote, null, 2)}\n`, `sem ${nome}`)

  if (modulo.hooks.length > 0 && existsSync(caminho('.claude/travas/travas.json'))) {
    const travas = lerJson('.claude/travas/travas.json')
    for (const chave of modulo.hooks) delete travas[chave]
    gravar('.claude/travas/travas.json', `${JSON.stringify(travas, null, 2)}\n`, `sem ${nome}`)
  }
  if (modulo.permissions.length > 0 && existsSync(caminho('.claude/settings.json'))) {
    const ajustes = lerJson('.claude/settings.json')
    for (const [grupo, regras] of Object.entries(ajustes.permissions ?? {})) {
      if (Array.isArray(regras)) {
        ajustes.permissions[grupo] = regras.filter((regra) => !modulo.permissions.includes(regra))
      }
    }
    gravar('.claude/settings.json', `${JSON.stringify(ajustes, null, 2)}\n`, `sem ${nome}`)
  }

  // O módulo religável guarda os arquivos dele para uma próxima vez.
  if (modulo.religavel) {
    copiarDoModulo(nome, 'encaixes')
    for (const rel of Object.keys(modulo.trechos ?? {}))
      gravar(rel, tirarTrechos(ler(rel), nome, rel), `sem ${nome}`)
    return
  }
  apagar(`modules/${nome}`)
  tirarDoManifesto(nome, modulo)
  for (const rel of listarTextos()) {
    if (existsSync(caminho(rel))) gravar(rel, tirarTrechos(ler(rel), nome, rel), `sem ${nome}`)
  }
}

// O manifesto da atualização do template não cita arquivo de módulo que saiu. Tira a linha da regra,
// sem reformatar o resto.
function tirarDoManifesto(nome, modulo) {
  const manifesto = 'doc/template/manifesto.json'
  if (!existsSync(caminho(manifesto))) return
  const doModulo = (padrao) =>
    modulo.files.some((arquivo) => padrao === arquivo || padrao.startsWith(`${arquivo}/`))
  const texto = ler(manifesto)
    .split('\n')
    .filter((linha) => {
      const padrao = /^\s*\["[a-z]+",\s*"([^"]+)"\],?\s*$/.exec(linha)?.[1]
      return !padrao || !doModulo(padrao)
    })
    .join('\n')
    .replace(/,(\s*\n\s*\])/, '$1')
    .replace(/\n{3,}/g, '\n\n')
  gravar(manifesto, texto, `sem ${nome}`)
}

function ligar(nome, modulo) {
  copiarDoModulo(nome, 'files')
  porTrechos(nome, modulo)

  const pacote = lerJson('package.json')
  for (const grupo of ['devDependencies', 'scripts']) {
    pacote[grupo] = { ...pacote[grupo], ...modulo[grupo] }
  }
  pacote.devDependencies = Object.fromEntries(Object.entries(pacote.devDependencies).sort())
  gravar('package.json', `${JSON.stringify(pacote, null, 2)}\n`, `com ${nome}`)
}

function trocarNome(nome) {
  for (const rel of listarTextos()) {
    gravar(rel, ler(rel).replaceAll(NOME_MARCADO, nome), 'nome do projeto')
  }
  const pacote = lerJson('package.json')
  pacote.name = nome
  gravar('package.json', `${JSON.stringify(pacote, null, 2)}\n`, 'nome do projeto')

  // O README do template leva o nome dele no título, e não o marcador: é a página pública no GitHub.
  if (existsSync(caminho('README.md'))) {
    const titulo = new RegExp(`^# ${NOME_DO_TEMPLATE}$`, 'm')
    gravar('README.md', ler('README.md').replace(titulo, `# ${nome}`), 'nome do projeto')
  }

  const banco = 'supabase/config.jsonc'
  if (existsSync(caminho(banco))) {
    gravar(banco, ler(banco).replace(`"${NOME_DO_TEMPLATE}"`, `"${nome}"`), 'nome do projeto')
  }
}

/** Confere que nada do que o módulo declarou sobrou. */
function conferirDesligado(nome, modulo) {
  const restos = []
  const contem = (rel, texto) => existsSync(caminho(rel)) && ler(rel).includes(texto)
  for (const job of modulo.ciJobs) {
    if (contem('.github/workflows/ci.yml', `\n  ${job}:`)) restos.push(`job ${job} no ci.yml`)
  }
  for (const variavel of modulo.envVars) {
    if (contem('.env.example', variavel)) restos.push(`${variavel} no .env.example`)
  }
  if (!modulo.religavel) {
    for (const linha of modulo.gitignore) {
      if (contem('.gitignore', linha)) restos.push(`${linha} no .gitignore`)
    }
  }
  if (restos.length > 0) falhar(`sobrou do módulo ${nome}: ${restos.join(', ')}`)
}

const modulos = Object.fromEntries(
  readdirSync(caminho('modules'))
    .filter((nome) => statSync(caminho(`modules/${nome}`)).isDirectory())
    .map((nome) => [nome, lerJson(`modules/${nome}/module.json`)]),
)
const projeto = lerJson('.projeto.json')
// Nome do módulo → chave no .projeto.json. O módulo removido só existe no .projeto.json, e o novo, que
// chegou por `pnpm template:atualizar`, só em modules/.
const chaves = Object.fromEntries([
  ...Object.entries(projeto)
    .filter(([, valor]) => typeof valor === 'boolean')
    .map(([chave]) => [chave.replace(/[A-Z]/g, (letra) => `-${letra.toLowerCase()}`), chave]),
  ...Object.entries(modulos).map(([nome, { chave }]) => [nome, chave]),
])
const opcoes = lerOpcoes(chaves)

if (Object.keys(opcoes).length === 0)
  falhar('nada a fazer. Exemplo: --nome=meu-app --supabase=false')

// Recusa o impossível antes de mexer em qualquer arquivo.
for (const nome of Object.keys(chaves)) {
  if (opcoes[nome] === true && !projeto[chaves[nome]] && !modulos[nome]?.religavel) {
    falhar(`o módulo ${nome} já foi removido e não dá para religar. Copie-o de um template novo.`)
  }
}

for (const [nome, chave] of Object.entries(chaves)) {
  const pedido = opcoes[nome]
  if (pedido === undefined || pedido === Boolean(projeto[chave])) continue
  if (pedido) ligar(nome, modulos[nome])
  else {
    desligar(nome, modulos[nome])
    if (!simular) conferirDesligado(nome, modulos[nome])
  }
  projeto[chave] = pedido
}

if (opcoes.nome) {
  trocarNome(opcoes.nome)
  projeto.nome = opcoes.nome
}
gravar('.projeto.json', `${JSON.stringify(projeto, null, 2)}\n`, 'estado')

// A configuração mexe em doc/tecnico/ e nas dependências: a ADR dela é o registro que as travas pedem.
const adrs = 'doc/tecnico/adr'
if (mudancas.length > 0 && existsSync(caminho(adrs))) {
  const numeros = readdirSync(caminho(adrs)).map((arquivo) => Number.parseInt(arquivo, 10) || 0)
  const numero = String(Math.max(0, ...numeros) + 1).padStart(4, '0')
  const ligados = Object.entries(chaves).filter(([, chave]) => projeto[chave])
  const citar = (nomes) => nomes.map((nome) => `\`${nome}\``).join(', ') || 'nenhum'
  const lista = citar(ligados.map(([nome]) => nome))
  const religaveis = citar(Object.keys(modulos).filter((nome) => modulos[nome].religavel))
  gravar(
    `${adrs}/${numero}-modulos-do-projeto.md`,
    `# ${numero}. Define os módulos do projeto

- Status: Aceita
- Data: ${new Date().toISOString().slice(0, 10)}

## Contexto

O template traz módulos opcionais, e o projeto só carrega o que usa.

## Decisão

Módulos ligados: ${lista}. O estado fica em \`.projeto.json\`.

## Consequências

Os arquivos, a documentação e as dependências dos outros módulos saíram do repositório. Podem ser
ligados depois: ${religaveis}.

## Alternativas descartadas

Manter tudo "por garantia": documentação do que não existe confunde quem lê e gasta contexto.
`,
    'registro da configuração',
  )
}

const unicas = [...new Set(mudancas)]
console.log(`${simular ? 'Simulação, nada foi gravado' : 'Configurado'}: ${basename(RAIZ)}`)
for (const linha of unicas) console.log(`  ${linha}`)
if (unicas.length === 0) console.log('  nada mudou')

if (!simular && !semInstalar) {
  const rodar = (...args) => execFileSync('pnpm', args, { cwd: RAIZ, stdio: 'inherit' })
  rodar('install', '--no-frozen-lockfile')
  rodar('exec', 'prettier', '--write', '--log-level', 'warn', '.')
  if (opcoes.e2e && projeto.e2e) rodar('exec', 'playwright', 'install', 'chromium')
}
