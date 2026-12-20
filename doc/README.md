# Documentação

O que o produto é fica separado de como o código é construído. Leia só o arquivo da tarefa.

| Pasta | O que vive aqui | Quem escreve | Quando muda |
| --- | --- | --- | --- |
| `produto/` | visão, metas, KPIs, regras de negócio, MVP, roadmap, decisões | `/briefing` | quando uma ideia entra, é adiada ou sai |
| `specs/` | uma pasta por funcionalidade: `spec.md` (o quê) e `plano.md` (como) | `/briefing`, `/spec` e `/plano` | a spec aprovada congela; reabre com `/spec reabrir NNN` |
| `tecnico/` | como o código é construído, e as ADRs | à mão ou por `/adr` | junto com uma ADR <!-- linha:adr-rigido --> |
| `historico/` | entradas antigas do `PROGRESS.md`, por mês | `scripts/rotacionar-progresso.mjs` | sozinho; não é leitura padrão |

O ponto em que o projeto está fica em `PROGRESS.md`, na raiz.

## `tecnico/`

| Assunto | Arquivo |
| --- | --- |
| Onde uma lógica mora | `arquitetura.md` |
| Onde criar arquivo ou pasta | `estrutura-pastas.md` |
| Service, contrato e erro | `camada-servicos.md` |
| Busca, cache e invalidação | `react-query.md` |
| Estilo, nomes, formulário | `convencoes-codigo.md` |
| Quando e como testar | `testes.md` |
| Tokens e componentes | `design-system.md` |
| Por que cada biblioteca | `tecnologia.md` |
| Publicar na Vercel | `deploy.md` |
| Tabela, coluna, relação | `modelagem-dados.md` <!-- linha:supabase --> |
| Quem lê e grava o quê | `rls-e-permissoes.md` <!-- linha:supabase --> |

## Por que spec e plano são arquivos separados

O `implementador` lê só o `plano.md`, que já copia as restrições da spec. O `revisor` compara o código
com a `spec.md`. Cada agente carrega metade do texto.

## Mudar uma regra técnica

1. `/adr <decisão>` cria `tecnico/adr/NNNN-titulo.md` a partir do modelo.
2. O documento técnico muda no mesmo commit.
<!-- modulo:adr-rigido -->

O pre-commit e o CI recusam mudança em `tecnico/` sem uma ADR nova junto.
<!-- /modulo:adr-rigido -->

ADR aceita não é editada: uma nova a substitui, e só a linha de status da antiga muda.
