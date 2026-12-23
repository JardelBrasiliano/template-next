// Regras para comandos de terminal do Claude. Lê o comando por argumento, não por texto solto: um
// `-n` dentro da mensagem de commit não é `--no-verify`.
import { bloqueioDependencia } from './regras.mjs'

/** @typedef {import('./nucleo.mjs').Bloqueio} Bloqueio */
/** @typedef {{ palavras: string[], destinos: string[] }} Parte */

const EMBRULHOS = new Set([
  'rtk',
  'command',
  'exec',
  'time',
  'nohup',
  'sudo',
  'env',
  'builtin',
  'proxy',
])
const FIM_DE_PARTE = new Set(['&&', '||', ';', '|', '&', '\n', '(', ')', '{', '}'])

/** Tira o corpo dos heredocs: é texto, não comando. @param {string} comando */
function semHeredoc(comando) {
  return comando.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2(?=\n|\)|$)/g, '$3')
}

/**
 * Quebra uma linha de shell em partes, cada uma com as palavras e os destinos de `>`.
 * @param {string} comando
 * @returns {Parte[]}
 */
export function partir(comando) {
  const texto = semHeredoc(comando)
  /** @type {Parte[]} */
  const partes = []
  /** @type {Parte} */
  let parte = { palavras: [], destinos: [] }
  let palavra = ''
  let temPalavra = false
  let aspas = ''
  let esperaDestino = false
  /** @type {string[]} */
  const internos = []

  const fecharPalavra = () => {
    if (!temPalavra) return
    if (esperaDestino) parte.destinos.push(palavra)
    else parte.palavras.push(palavra)
    esperaDestino = false
    palavra = ''
    temPalavra = false
  }
  const fecharParte = () => {
    fecharPalavra()
    esperaDestino = false
    if (parte.palavras.length > 0 || parte.destinos.length > 0) partes.push(parte)
    parte = { palavras: [], destinos: [] }
  }

  for (let i = 0; i < texto.length; i += 1) {
    const c = String(texto[i])
    const dois = texto.slice(i, i + 2)

    if (aspas === "'") {
      if (c === "'") aspas = ''
      else palavra += c
      continue
    }
    if (dois === '$(' || c === '`') {
      // Substituição de comando: roda de verdade, então também é conferida.
      const inicio = i + (c === '`' ? 1 : 2)
      let fim = inicio
      let nivel = 1
      for (; fim < texto.length && nivel > 0; fim += 1) {
        if (c === '`') nivel -= texto[fim] === '`' ? 1 : 0
        else if (texto[fim] === '(') nivel += 1
        else if (texto[fim] === ')') nivel -= 1
      }
      internos.push(texto.slice(inicio, fim - 1))
      temPalavra = true
      i = fim - 1
      continue
    }
    if (c === '\\') {
      if (texto[i + 1] !== '\n') {
        palavra += texto[i + 1] ?? ''
        temPalavra = true
      }
      i += 1
      continue
    }
    if (aspas === '"') {
      if (c === '"') aspas = ''
      else palavra += c
      continue
    }
    if (c === '"' || c === "'") {
      aspas = c
      temPalavra = true
      continue
    }
    if (c === '>') {
      if (/^\d$/.test(palavra)) {
        palavra = ''
        temPalavra = false
      }
      fecharPalavra()
      if (texto[i + 1] === '>' || texto[i + 1] === '|') i += 1
      if (texto[i + 1] === '&') {
        // `2>&1` não escreve em arquivo.
        i += 2
        continue
      }
      esperaDestino = true
      continue
    }
    if (dois === '&&' || dois === '||') {
      fecharParte()
      i += 1
      continue
    }
    if (c === '&' && texto[i + 1] === '>') continue
    if (FIM_DE_PARTE.has(c) && !(/[{}]/.test(c) && temPalavra)) {
      fecharParte()
      continue
    }
    if (/\s/.test(c)) {
      fecharPalavra()
      continue
    }
    if (c === '#' && !temPalavra) {
      while (i < texto.length && texto[i] !== '\n') i += 1
      fecharParte()
      continue
    }
    palavra += c
    temPalavra = true
  }
  fecharParte()
  return [...partes, ...internos.flatMap(partir)]
}

/** Separa as variáveis do começo (`HUSKY=0 git ...`) e os embrulhos. @param {string[]} palavras */
function desembrulhar(palavras) {
  const variaveis = []
  let i = 0
  for (; i < palavras.length; i += 1) {
    const palavra = String(palavras[i])
    if (/^[A-Za-z_]\w*=/.test(palavra)) variaveis.push(palavra)
    else if (!EMBRULHOS.has(palavra.split('/').pop() ?? '')) break
  }
  const [programa = '', ...args] = palavras.slice(i)
  return { variaveis, programa: programa.split('/').pop() ?? '', args }
}

/** Subcomando do git, pulando as opções globais. @param {string[]} args */
function lerGit(args) {
  const configs = []
  let pasta = null
  let i = 0
  for (; i < args.length; i += 1) {
    const arg = String(args[i])
    if (arg === '-c') configs.push(String(args[(i += 1)]))
    else if (arg === '-C') pasta = String(args[(i += 1)])
    else if (!arg.startsWith('-')) break
  }
  return { configs, pasta, sub: args[i] ?? '', resto: args.slice(i + 1) }
}

/** Diz se os argumentos de `git commit` pulam os hooks. @param {string[]} resto */
export function pulaHooks(resto) {
  for (let i = 0; i < resto.length; i += 1) {
    const arg = String(resto[i])
    if (arg === '--') return false
    if (/^--no-v/.test(arg)) return true
    if (
      /^--(message|file|author|date|template|reuse-message|reedit-message|fixup|squash|trailer|cleanup)$/.test(
        arg,
      )
    ) {
      i += 1
    } else if (/^-[a-zA-Z]/.test(arg)) {
      for (let j = 1; j < arg.length; j += 1) {
        const letra = String(arg[j])
        if (letra === 'n') return true
        if (/[mFCct]/.test(letra)) {
          // O resto da palavra, ou a palavra seguinte, é o valor da opção.
          if (j === arg.length - 1) i += 1
          break
        }
        if (/[Su]/.test(letra)) break
      }
    }
  }
  return false
}

/** Pacotes que um comando instalaria. @param {string} programa @param {string[]} args */
function pacotesInstalados(programa, args) {
  const semValor = args.filter(
    (arg, i) => !/^(--filter|-F|--dir|-C|--reporter|--store-dir)$/.test(args[i - 1] ?? ''),
  )
  const [sub, ...alvos] = semValor.filter((arg) => !arg.startsWith('-'))
  if (programa === 'pnpm') {
    if (sub === 'add') return alvos.length > 0 ? alvos : ['pnpm add']
    return sub === 'install' || sub === 'i' ? alvos : []
  }
  if (programa === 'npm')
    return /^(i|in|ins|install|add)$/.test(sub ?? '')
      ? alvos.length > 0
        ? alvos
        : ['npm install']
      : []
  if (programa === 'yarn' || programa === 'bun') return sub === 'add' ? alvos : []
  return []
}

/** Arquivos em que o comando escreve, fora os de `>`. @param {string} programa @param {string[]} args */
function arquivosEscritos(programa, args) {
  const alvos = args.filter((arg) => !arg.startsWith('-'))
  if (programa === 'tee' || programa === 'rm' || programa === 'mv' || programa === 'truncate')
    return alvos
  if (programa === 'cp' || programa === 'install' || programa === 'ln') return alvos.slice(-1)
  if (programa === 'sed' && args.some((arg) => /^(-[a-zA-Z]*i|--in-place)/.test(arg))) return alvos
  if (programa === 'perl' && args.some((arg) => /^-\w*i/.test(arg))) return alvos
  return []
}

/** @typedef {(caminho: string, pasta: string | null) => string[] | null} ArquivosDaPasta */

/**
 * Caminhos que `git mv` e `git rm` mudam. Ao mover uma pasta, o destino ainda não existe e pareceria
 * um arquivo solto: no lugar dele entra cada arquivo, no caminho em que vai ficar.
 * @param {string} sub @param {string[]} alvos @param {string | null} pasta
 * @param {ArquivosDaPasta} arquivosDaPasta
 */
function caminhosDoGit(sub, alvos, pasta, arquivosDaPasta) {
  const destino = alvos.at(-1)
  if (sub !== 'mv' || destino === undefined || alvos.length < 2) return alvos
  const destinoExiste = arquivosDaPasta(destino, pasta) !== null
  const caminhos = []
  let temArquivo = false
  for (const origem of alvos.slice(0, -1)) {
    caminhos.push(origem)
    const arquivos = arquivosDaPasta(origem, pasta)
    if (arquivos === null) {
      temArquivo = true
      continue
    }
    const semBarra = destino.replace(/\/+$/, '')
    // Para pasta que já existe, o git move a origem para dentro dela.
    const base = destinoExiste
      ? `${semBarra}/${origem.replace(/\/+$/, '').split('/').pop()}`
      : semBarra
    for (const arquivo of arquivos) caminhos.push(`${origem}/${arquivo}`, `${base}/${arquivo}`)
  }
  if (temArquivo) caminhos.push(destino)
  return caminhos
}

/**
 * @param {{
 *   comando: string, travas: any, branch: string, primeiroCommit: boolean,
 *   conferirEscrita: (caminho: string, pasta: string | null) => Bloqueio | null,
 *   arquivosDaPasta: ArquivosDaPasta,
 *   foraDoProjeto: (pasta: string) => boolean
 * }} pedido
 * @returns {Bloqueio | null}
 */
export function avaliarComando({
  comando,
  travas,
  branch,
  primeiroCommit,
  conferirEscrita,
  // Sem leitor de pastas, todo caminho é conferido como veio no comando.
  arquivosDaPasta = () => null,
  foraDoProjeto,
}) {
  let branchAtual = branch
  /** @type {string | null} */
  let pasta = null

  for (const { palavras, destinos } of partir(comando)) {
    const { variaveis, programa, args } = desembrulhar(palavras)

    if (/^(ba|z|da)?sh$/.test(programa) && args.some((arg) => /^-\w*c$/.test(arg))) {
      const interno = args[args.findIndex((arg) => /^-\w*c$/.test(arg)) + 1] ?? ''
      const bloqueio = avaliarComando({
        comando: interno,
        travas,
        branch: branchAtual,
        primeiroCommit,
        conferirEscrita,
        arquivosDaPasta,
        foraDoProjeto,
      })
      if (bloqueio) return bloqueio
    }
    if (programa === 'cd') pasta = args[0] ?? null

    const desligaHusky = [...variaveis, ...(programa === 'export' ? args : [])].some(
      (item) => item === 'HUSKY=0',
    )
    if (desligaHusky) return bloqueioVerificacao('HUSKY=0')

    if (programa === 'rm') {
      const curtas = args.filter((arg) => /^-[a-zA-Z]+$/.test(arg)).join('')
      if (
        (/r/i.test(curtas) || args.includes('--recursive')) &&
        (/f/.test(curtas) || args.includes('--force'))
      ) {
        return {
          oQue: 'rm -rf.',
          porQue: 'apaga sem volta e sem perguntar.',
          faca: 'apague arquivo por arquivo, ou peça ao dono para rodar.',
        }
      }
    }

    if (programa === 'git') {
      const { configs, pasta: pastaGit, sub, resto } = lerGit(args)
      if (sub === 'push') {
        return {
          oQue: 'git push.',
          porQue: 'enviar código é decisão do dono.',
          faca: 'entregue a ele o comando: git push -u origin <branch>.',
        }
      }
      if (configs.some((config) => /^core\.hookspath=/i.test(config)))
        return bloqueioVerificacao('core.hooksPath')
      if (
        sub === 'config' &&
        resto.some((arg) => /^core\.hookspath$/i.test(arg)) &&
        resto.length > 1
      ) {
        return bloqueioVerificacao('core.hooksPath')
      }
      if (sub === 'switch' || sub === 'checkout') {
        const nome = resto.filter((arg) => !arg.startsWith('-'))[0]
        if (nome && !resto.includes('--')) branchAtual = nome
      }
      const alvo = pastaGit ?? pasta
      const outroRepo = alvo !== null && foraDoProjeto(alvo)
      if (!outroRepo && (sub === 'commit' || sub === 'cherry-pick' || sub === 'revert')) {
        if (sub === 'commit' && pulaHooks(resto)) return bloqueioVerificacao('--no-verify')
        if (!primeiroCommit && travas.branchesProtegidas.includes(branchAtual))
          return bloqueioBranch(branchAtual)
      }
      if (sub === 'mv' || sub === 'rm') {
        const alvos = resto.filter((item) => !item.startsWith('-'))
        for (const caminho of caminhosDoGit(sub, alvos, pasta, arquivosDaPasta)) {
          const bloqueio = conferirEscrita(caminho, pasta)
          if (bloqueio) return bloqueio
        }
      }
    }

    const pacotes = pacotesInstalados(programa, args)
    if (pacotes.length > 0 && !(pasta !== null && foraDoProjeto(pasta))) {
      return bloqueioDependencia(pacotes.join(', '))
    }

    for (const proibido of travas.banco?.comandos ?? []) {
      const pecas = proibido.split(' ')
      const inicio = palavras.indexOf(pecas[0])
      const seguintes = palavras.slice(inicio + 1)
      if (
        inicio >= 0 &&
        pecas.slice(1).every((/** @type {string} */ peca) => seguintes.includes(peca))
      ) {
        return {
          oQue: `${proibido}.`,
          porQue: 'mexe no banco de produção.',
          faca: 'entregue o comando ao dono (doc/tecnico/deploy.md).',
        }
      }
    }

    for (const destino of [...destinos, ...arquivosEscritos(programa, args)]) {
      if (destino.startsWith('/dev/')) continue
      const bloqueio = conferirEscrita(destino, pasta)
      if (bloqueio) return bloqueio
    }
  }
  return null
}

/** @param {string} como @returns {Bloqueio} */
function bloqueioVerificacao(como) {
  return {
    oQue: `pular as verificações do commit (${como}).`,
    porQue: 'o CI roda tudo de novo e recusaria o PR.',
    faca: 'corrija o que o hook acusou e faça o commit de novo.',
  }
}

/** @param {string} branch @returns {Bloqueio} */
export function bloqueioBranch(branch) {
  return {
    oQue: `commit direto na ${branch}.`,
    porQue: 'ela só recebe código revisado, por PR.',
    faca: 'git switch -c feat/<nome> (ou fix/<nome>) e faça o commit lá.',
  }
}
