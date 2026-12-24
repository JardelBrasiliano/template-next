# Módulos

| Módulo | Recomende ligar quando | Desligar remove | Volta depois? |
| --- | --- | --- | --- |
| `supabase` | há dado por pessoa ou login | banco, cliente, sessão no `proxy.ts` (a CSP fica), docs, skill e job do CI | não <!-- linha:supabase --> |
| `responsivo` | abre em celular e computador | breakpoints, regra mobile-first e item de revisão | não <!-- linha:responsivo --> |
| `adr-rigido` | mais de uma pessoa, ou produto de vida longa | o bloqueio de `doc/tecnico/` sem ADR; as ADRs continuam | não |
| `e2e` | há fluxo que, quebrado, custa caro (login, pagamento) | teste de fumaça e workflow; o Playwright fica, para conferir o design | sim |
| `analytics` | o app vai ao ar para o público, e o dono quer ver onde as pessoas param | eventos, banner de cookies, `pnpm funil` e `analytics.md`; o encaixe vazio fica | sim |

## Dependências entre módulos

- `e2e` com banco testa também o cadastro e o login, contra o banco local com Docker. Sem banco, testa
  só se a página inicial abre.
- `adr-rigido` desligado não muda as outras travas: ADR aceita segue congelada, e dependência nova
  segue pedindo ADR.
- `analytics` só mede com o ID do GA4 em produção, que o dono cria. Pode ligar perto do lançamento.
- Nenhum módulo exige outro.

## Depois

- Ligar num projeto em andamento um módulo que volta: `/configurar` de novo. Só ele muda.
- Precisa de um módulo que saiu? Copie os arquivos de um template novo, com ADR e revisão.
