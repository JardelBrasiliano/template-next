import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const RAIZ = process.cwd()

/** Saída de um processo: código e texto. */
export interface Saida {
  codigo: number | null
  erro: string
  texto: string
}

/** Repositório git temporário com a configuração das travas do projeto. */
export interface Repo {
  pasta: string
  git: (...args: string[]) => string
  gravar: (rel: string, conteudo: string) => void
  commit: (mensagem: string) => void
  /** Roda um script do projeto com este repositório como raiz. */
  node: (script: string, args?: string[], entrada?: unknown, env?: Record<string, string>) => Saida
  apagar: () => void
}

export function criarRepo(): Repo {
  const pasta = realpathSync(mkdtempSync(join(tmpdir(), 'travas-')))
  const git = (...args: string[]): string =>
    execFileSync('git', args, { cwd: pasta, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  const gravar = (rel: string, conteudo: string): void => {
    mkdirSync(dirname(join(pasta, rel)), { recursive: true })
    writeFileSync(join(pasta, rel), conteudo)
  }

  git('init', '-q', '-b', 'main')
  git('config', 'user.email', 'teste@example.com')
  git('config', 'user.name', 'Teste')
  git('config', 'commit.gpgsign', 'false')
  // Sem manutenção em segundo plano: ela escreve na pasta enquanto o teste a apaga.
  git('config', 'maintenance.auto', 'false')
  git('config', 'gc.auto', '0')
  for (const item of ['.claude', 'scripts', 'doc']) {
    cpSync(join(RAIZ, item), join(pasta, item), {
      recursive: true,
      // As specs reais ficam de fora, só o modelo vai: tarefa feita nelas mudaria o resultado.
      filter: (origem) =>
        !origem.endsWith('/estado') &&
        (dirname(origem) !== join(RAIZ, 'doc/specs') || origem.endsWith('/_modelo')),
    })
  }

  return {
    pasta,
    git,
    gravar,
    commit: (mensagem) => {
      git('add', '-A')
      git('commit', '-q', '--allow-empty', '-m', mensagem)
    },
    node: (script, args = [], entrada = undefined, env = {}) => {
      const { status, stdout, stderr } = spawnSync(
        process.execPath,
        [join(pasta, script), ...args],
        {
          cwd: pasta,
          encoding: 'utf8',
          input: entrada === undefined ? '' : JSON.stringify(entrada),
          env: {
            ...process.env,
            CLAUDE_PROJECT_DIR: pasta,
            GITHUB_BASE_REF: '',
            GITHUB_HEAD_REF: '',
            ...env,
          },
        },
      )
      return { codigo: status, erro: stderr, texto: stdout }
    },
    apagar: () => rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }),
  }
}
