# Documentação

O que o produto é fica separado de como o código é construído. Leia só o arquivo da tarefa.

| Pasta | O que vive aqui | Quem escreve | Quando muda |
| --- | --- | --- | --- |
| `produto/` | visão, objetivo, regras de negócio, MVP, roadmap, decisões | `/briefing` | quando uma ideia entra, é adiada ou sai |
| `specs/` | uma pasta por funcionalidade: `spec.md` (o quê) e `plano.md` (como, até concluir); a concluída vai para `specs/concluidas/` | `/briefing`, `/spec` e `/plano` | a spec aprovada congela; reabre com `/spec reabrir NNN` |
| `tecnico/` | como o código é construído, e as ADRs | à mão ou por `/adr` | junto com uma ADR <!-- linha:adr-rigido --> |
| `historico/` | entradas antigas do `PROGRESS.md`, por mês | `scripts/rotacionar-progresso.mjs` | sozinho; não é leitura padrão |
| `template/` | versões do template: `CHANGELOG.md`, `manifesto.json` e como atualizar | quem mantém o template | a cada versão; o projeto não edita |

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
| Primeiro deploy de produção: HTTPS, WAF, buscadores | `lancamento.md` |
| Tabela, coluna, relação | `modelagem-dados.md` <!-- linha:supabase --> |
| Quem lê e grava o quê | `rls-e-permissoes.md` <!-- linha:supabase --> |

## Por que spec e plano são arquivos separados

A spec diz o quê, e o plano, só o que quem constrói erraria sozinho. O plano não repete a spec: um script
monta o pacote de cada tarefa com a spec, as regras citadas e a parte do plano que interessa. Assim nenhum
agente lê o plano inteiro.

Os dois também duram tempos diferentes. O plano só serve para construir: ao concluir a spec, o
`marcar-status.mjs` o apaga. A spec fica quando muda algo que a pessoa vê, regra, dado ou permissão. A
spec só técnica sai inteira, a não ser que o `mvp.md` a cite. O que saiu continua no histórico do git, e
`/spec reabrir NNN` traz o plano de volta. Spec técnica que já saiu não reabre: a mudança pede uma nova.

## Mudar uma regra técnica

1. `/adr <decisão>` cria `tecnico/adr/NNNN-titulo.md` a partir do modelo.
2. O documento técnico muda no mesmo commit.

No próprio template, antes do `/configurar`, não há ADR: a decisão entra em "Não lançado", no
`template/CHANGELOG.md`, e as travas pedem essa entrada no lugar da ADR. O projeto novo nasce só com
`tecnico/adr/0000-modelo.md`.
<!-- modulo:adr-rigido -->

O pre-commit e o CI recusam mudança em `tecnico/` sem uma ADR nova junto.
<!-- /modulo:adr-rigido -->

ADR aceita não é editada: uma nova a substitui, e só a linha de status da antiga muda.
