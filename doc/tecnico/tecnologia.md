# Tecnologia

Por que cada peça está aqui. Dependência nova entra por `/dependencia <pacote>`, que avalia, pede
aprovação e registra uma ADR.

| Peça | Por quê | O que custa |
| --- | --- | --- |
| Next.js (App Router) | rota, servidor e build num lugar só | muda rápido: confira a doc da versão instalada |
| TypeScript `strict` | erro aparece antes de rodar | versão presa ao que o `typescript-eslint` aceita |
| Panda CSS | CSS gerado no build, com tokens tipados | passo de `codegen`; só enxerga valor estático |
| TanStack Query | cache, hidratação e invalidação prontos | disciplina de chaves (`react-query.md`) |
| React Hook Form | formulário sem render a cada tecla | `defaultValues` é lido uma vez |
| Valibot | schema que gera tipo, e pesa pouco no navegador | menos exemplos prontos que o Zod |
| Supabase | Postgres, login e permissão no banco | a regra de acesso vive em SQL <!-- linha:supabase --> |
| Vitest e Testing Library | rápido, e testa o que a pessoa vê | jsdom não é navegador |
| Playwright | fotografa o design e o app, para comparar | usa o Chrome da máquina; imagens no git |
| Husky, lint-staged, commitlint | erro barrado antes do commit | segundos a mais por commit |

## Versões

- `package.json` usa a última versão estável na criação. O Node fica no `.nvmrc`, e o pnpm, em
  `packageManager`.
- TypeScript fica em `~6.0` enquanto o `typescript-eslint` não aceitar a 7.
- O pnpm recusa pacote publicado há menos de 24 horas. É proteção contra versão comprometida: use a
  anterior, não desligue a regra.
