// Lê o JSON que o Claude Code manda para o hook.
import { readFileSync } from 'node:fs'

export const raiz = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

export function lerEntrada() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'))
  } catch {
    return {}
  }
}
