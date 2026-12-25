# template-next

Template Next.js com Panda CSS e engenharia de contexto para o Claude Code: da ideia ao MVP, com
planos, testes e travas.

## Comece aqui (projeto novo)

Precisa de Node 22.12 ou mais novo, pnpm, `gh` e Claude Code.
Para o banco local, também de Docker. <!-- linha:supabase -->

1. `gh repo create meu-app --template JardelBrasiliano/template-next --private --clone`
2. `cd meu-app && pnpm install && claude`
3. `/briefing`: descreva a ideia, mande prints e links, responda às perguntas.
4. `/configurar`: aplica o que o briefing decidiu.
5. Digite `/implementar mvp`: ele constrói **uma spec** e para. Para a próxima, `/clear` e o mesmo comando.
6. `pnpm dev` e abra http://localhost:3000.
<!-- modulo:supabase -->

Com o banco: `pnpm db:start`, copie `.env.example` para `.env.development.local` e preencha com o que
`pnpm db:status` mostrar.
<!-- /modulo:supabase -->

## No dia a dia

| Quero... | Use | Modelo |
| --- | --- | --- |
| Discutir uma ideia nova ou um item do roadmap | `/briefing <ideia>` | Opus |
| Descrever algo pequeno já decidido | `/spec <funcionalidade>` | Sonnet |
| Planejar uma spec | `/plano NNN` | Opus |
| Construir | `/implementar NNN` | Sonnet |
| Ajustar o que ficou pronto | `/ajustes NNN <o que mudar>` | Sonnet |
| Tirar os arquivos do MVP entregue e achar código sem uso | `pnpm mvp:limpar` | nenhum |
| Revisar antes do PR para a `dev` | `/auditar` | Sonnet, e Opus no agente |
| Conferir a segurança antes do PR para a `main` | `/auditar producao` | Sonnet, e Opus no agente |
| Saber onde parei e como continuar | `/retomar` | Sonnet |
| Registrar uma decisão técnica | `/adr` | Opus |

Os comandos já trocam de modelo sozinhos, mas só no turno em que você os **digita**: colado, o comando
não troca. Numa conversa longa, como a do `/briefing`, abra a sessão no mesmo modelo (`/model opus`). Os
agentes têm modelo próprio.

**Para gastar menos:** uma spec por sessão, `/clear` entre elas, design entregue no `/briefing`, e o
feedback sobre o que ficou pronto pelo `/ajustes`, numa sessão nova.

O trabalho sai da `dev` e volta para ela por PR. A `main` é produção e só recebe PR da `dev`.

## Onde está cada coisa

| Lugar | O que tem |
| --- | --- |
| `doc/produto/` | o que o produto é: objetivo, regras, MVP, roadmap (nasce no `/briefing`) |
| `doc/produto/design/` | as telas do design, que o código segue |
| `doc/specs/` | uma pasta por funcionalidade em andamento: `spec.md` (o quê) e `plano.md` (como, até concluir) |
| `doc/specs/concluidas/` | as specs entregues, sem o plano; a spec só técnica não fica, e o git guarda os dois |
| `doc/tecnico/` | como o código é construído, e as ADRs |
| `doc/template/` | versões do template, o porquê das decisões dele e como atualizar o projeto |
| `PROGRESS.md` | onde o projeto está agora |

## Comandos

| Comando | Faz |
| --- | --- |
| `pnpm dev`, `pnpm build` | roda local, gera a versão de produção |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` | os três que precisam passar |
| `pnpm db:start`, `pnpm db:types`, `pnpm test:db` | banco local, tipos e testes do banco <!-- linha:supabase --> |
| `pnpm test:e2e` | teste no navegador, com o módulo `e2e` ligado |
| `pnpm template:atualizar` | traz a versão nova do template (`doc/template/README.md`) |

## Módulos

Desligue com `/configurar`, uma vez, no começo. O `e2e` e o `analytics` podem ser ligados depois.

| Módulo | Começa | O que traz |
| --- | --- | --- |
| `supabase` | ligado | banco, login e permissão por linha <!-- linha:supabase --> |
| `responsivo` | ligado | mobile-first com breakpoints <!-- linha:responsivo --> |
| `adr-rigido` | ligado | `doc/tecnico/` só muda com ADR |
| `e2e` | desligado | teste de fumaça no navegador, com Playwright |
| `analytics` | desligado | funil no Google Analytics 4, com banner de cookies e `pnpm funil` |

## Travas

Cada uma bloqueia e diz o caminho certo: no Claude Code, no commit e no PR.

| Bloqueado | Faça |
| --- | --- |
| Mudar `doc/tecnico/` sem ADR <!-- linha:adr-rigido --> | `/adr` |
| Editar ADR aceita | `/adr`, que cria outra |
| Mudar `produto.md` ou `mvp.md` à mão | `/briefing <ideia>` |
| Editar spec aprovada | `/spec reabrir NNN` |
| Mexer em `CLAUDE.md`, `.claude/` ou MCP | `/contexto` |
| `pnpm add` | `/dependencia <pacote>` |
| Pasta fora do padrão em `src/` | `/adr` |
| Editar migration já commitada | `/nova-migration` <!-- linha:supabase --> |
| Commit na `main` ou na `dev`, `--no-verify`, `git push` pela IA | branch e PR; o push é seu |

## Deploy

Veja `doc/tecnico/deploy.md`. Antes do primeiro deploy de produção, siga o checklist de
`doc/tecnico/lancamento.md`: marcadores, HTTPS, WAF, Search Console e páginas legais.

## Atualização

O projeto criado a partir do template não se atualiza sozinho. Para trazer uma versão nova, rode
`pnpm template:atualizar`. O passo a passo está em `doc/template/README.md`.
