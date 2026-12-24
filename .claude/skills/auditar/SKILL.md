---
name: auditar
description: Audita o diff da branch contra as regras de doc/tecnico/ e devolve um relatório por severidade. Use antes de abrir um PR ou quando pedirem para auditar a branch. Não corrige, e não use para revisar um arquivo a fundo (é /revisar-codigo).
argument-hint: "[branch base, padrão dev]"
context: fork
agent: revisor
background: false
model: opus
---

# auditar

Só relata. Nunca edita. Base: `$ARGUMENTS`, ou `dev` se vier vazio.

1. `git diff --name-only <base>...HEAD`. Sem a branch local, use `origin/<base>`. Diff vazio? Diga e
   pare.
2. Separe os arquivos por categoria com `references/regras-por-categoria.md`. Leia **só** os
   documentos das categorias que apareceram.
3. Para cada arquivo, leia o diff e, se preciso, o arquivo. Cheque só as regras da categoria dele.
   Componente novo ou movido: confira o lugar com `.claude/references/promocao-componente.md`.
4. Rode as travas do PR inteiro: `node scripts/travas/todas.mjs --range <base>...HEAD`.
5. Rode `pnpm exec eslint <arquivos .ts e .tsx do diff>` e `pnpm typecheck`. Do `typecheck`, relate só
   erro em arquivo do diff.
6. Responda no formato de `.claude/references/formato-relatorio.md`.

Arquivo renomeado ou gerado não é achado. Problema que já existia antes do diff vai numa linha no fim,
fora do veredito.
