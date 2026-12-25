# Regras por categoria

Leia só a coluna "Documento" das categorias presentes no diff (todos em `doc/tecnico/`).

| Caminho | Documento | Checar |
| --- | --- | --- |
| `src/services/**` | `camada-servicos.md`, `react-query.md` | `v.parse` em toda resposta; chave pela factory; erro desconhecido sobe; a fonte não vaza; invalidação completa |
| `src/features/**`, `src/components/**` | `convencoes-codigo.md` | `Loading` e `Empty`; estilo em `styles.ts`; nada de cálculo na tela; erro diz o que fazer |
| `src/@design-system/**` | `design-system.md` | UI pura; token, não valor cru; `DS_REFERENCE.md` no diff; alvo de toque e foco |
| `src/app/**` | `arquitetura.md`, `react-query.md` | só rota e prefetch; `metadata`; `Suspense` e `error.tsx` acima de quem suspende |
| `src/env*.ts`, `*.server.ts`, `route.ts` | `arquitetura.md` | `server-only`; entrada validada; nenhum segredo na resposta nem no log |
| `*.test.ts(x)`, `tests/**` | `testes.md` | o teste falharia sem o código; nada de asserção sobre lista vazia |
| `supabase/**` | `modelagem-dados.md`, `rls-e-permissoes.md` | policy por operação; `grant` por coluna; índice na chave estrangeira; pgTAP; tipos regerados <!-- linha:supabase --> |
| `doc/tecnico/**` | `doc/README.md` | ADR junto (no template, entrada no `doc/template/CHANGELOG.md`); a regra nova não contradiz outra |
| `package.json` | `tecnologia.md` | ADR para dependência nova (no template, entrada no `doc/template/CHANGELOG.md`) |

Em toda categoria:

- símbolo exportado novo ou alterado com TSDoc (Baixo);
- componente novo no lugar certo;
- nenhum `console.log`, `TODO` ou código comentado (Baixo).
<!-- modulo:responsivo -->
- estilo novo funciona a 360px, e breakpoint só acrescenta (Médio).
<!-- /modulo:responsivo -->
