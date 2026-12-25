# [NOME_DO_PROJETO]

Next.js (App Router), TypeScript `strict`, Panda CSS, TanStack Query, React Hook Form, Valibot, Vitest.
<!-- modulo:supabase -->
Banco e login: Supabase.
<!-- /modulo:supabase -->
O que o produto é: `doc/produto/produto.md`. Leia só se a tarefa depende de regra de negócio.

## Antes de agir

Leia **só** o documento da tarefa, em `doc/tecnico/`.

| Tarefa | Leia |
| --- | --- |
| Decidir onde uma lógica mora | `arquitetura.md` |
| Criar arquivo ou pasta | `estrutura-pastas.md` |
| Service, contrato, erro | `camada-servicos.md` |
| Buscar, cachear, invalidar | `react-query.md` |
| Tela, estilo, formulário, nomes | `convencoes-codigo.md` |
| Componente compartilhado | `design-system.md` e `src/@design-system/DS_REFERENCE.md` |
| Tela nova ou mudança visual | `doc/produto/design/telas.md` e a imagem da tela |
| Teste | `testes.md` |
| Tabela ou coluna | `modelagem-dados.md` <!-- linha:supabase --> |
| Permissão, login, arquivo | `rls-e-permissoes.md` <!-- linha:supabase --> |
| Biblioteca ou versão | `tecnologia.md` |
| Publicar | `deploy.md` |
| Rota, `proxy.ts`, cache ou config do Next | a seção do assunto em `node_modules/next/dist/docs/` |

O `AGENTS.md` manda ler a doc do Next antes de qualquer código. Aqui isso vale **só** para a última
linha da tabela.

## Regras sempre válidas

- Sem `any`. Dado de fora passa por schema Valibot; resposta de service, por `v.parse`.
- Tela fala só com `@/services/<dominio>`. `app/` tem só rota, layout e prefetch.
- Identificador em inglês; rota, pasta de tela e texto exibido em PT-BR.
- Um cálculo, um lugar. Esconder botão não é segurança.
- Segredo só em `env.server.ts`. Nunca com `NEXT_PUBLIC_`.
- Tela segue a imagem do design; texto e regra seguem a spec. Design novo entra em `doc/produto/design/`.
- Estilo em `styles.ts`, variação em `recipe.ts`, valor sempre de token.
<!-- modulo:responsivo -->
- Mobile-first: estilo base para o celular, breakpoint só acrescenta.
<!-- /modulo:responsivo -->
- Todo erro na tela diz o que fazer. Dado que falta vira `[MARCADOR]` visível, nunca inventado.
- Branches: trabalho sai da `dev` e volta por PR; a `main` só recebe a `dev`. Push é do dono.
- Trava bloqueou? A mensagem diz o caminho certo. Siga-o; não contorne.
- Comunicação em PT-BR. Comando destrutivo só com aprovação.

## Escopo

`src/app` rotas · `src/features` telas · `src/components` com lógica · `src/services` dados ·
`src/@design-system` UI · `doc/produto` o quê · `doc/specs` specs e planos · `doc/tecnico` como ·
`scripts/travas` regras · `tests` testes do repositório. Não busque fora disso.

## Situação → skill

| Situação | Skill |
| --- | --- |
| Pedido pequeno e decidido | `spec` |
| Spec aprovada sem plano | `plano` |
| Ideia que precisa de "vale a pena?" | sugira `/briefing` |
| Construir | sugira `/implementar NNN` |
| Feedback do dono sobre spec pronta | sugira `/ajustes NNN` |
| Símbolo exportado criado ou alterado | `tsdoc` |
| Decisão ou regra técnica | `adr` |
| Tabela, coluna ou policy | `nova-migration` <!-- linha:supabase --> |
| Antes do PR | `auditar`; da `dev` para a `main`, `auditar producao` |

## Antes de terminar

`pnpm lint`, `pnpm typecheck` e `pnpm test` verdes, e `PROGRESS.md` em dia. Não rodou? Diga.
