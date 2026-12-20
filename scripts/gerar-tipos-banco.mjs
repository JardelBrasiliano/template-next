// Gera src/@supabase/database.types.ts a partir do banco local (`pnpm db:types`). Só grava se a CLI
// terminar bem, para uma falha não deixar o arquivo vazio.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const DESTINO = 'src/@supabase/database.types.ts'
const opcoes = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }

const tipos = execFileSync(
  'pnpm',
  ['exec', 'supabase', 'gen', 'types', 'typescript', '--local', '--schema', 'public'],
  opcoes,
)

if (!tipos.includes('export type Database')) {
  console.error('A CLI não devolveu os tipos. O banco local está no ar? Rode `pnpm db:start`.')
  process.exit(1)
}

writeFileSync(DESTINO, tipos)
execFileSync('pnpm', ['exec', 'prettier', '--write', DESTINO], opcoes)
console.log(`${DESTINO} atualizado.`)
