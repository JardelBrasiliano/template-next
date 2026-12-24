---
name: briefing
description: Discute o produto ou uma funcionalidade com rigor antes de existir código, e registra objetivo, MVP e decisões. Use para ideia nova, item do roadmap ou mudança de escopo. Não use para algo pequeno e já decidido (é /spec).
argument-hint: "[ideia ou item do roadmap]"
disable-model-invocation: true
model: opus
effort: high
---

# briefing

Pensar antes de construir. Nunca escreve código. Pedido: `$ARGUMENTS`

## Postura

Seja crítico. Diga "não" com o motivo e proponha a alternativa. Nada de elogio sem conteúdo. Se o dono
insistir depois de ouvir o risco, a decisão é dele: registre o risco e siga.

## Roteiro

1. `node .claude/scripts/skill-ativa.mjs entra briefing`. Ao terminar, ou se o dono desistir,
   `sai briefing`.
2. `node .claude/skills/briefing/scripts/estado.mjs`. O campo `modo` escolhe o caminho:
   - `inicial`: leia `references/modo-inicial.md`. Crie as branches: `dev` a partir da `main`, se não
     existir, e `mvp` a partir da `dev`. Tudo até o primeiro PR vive na `mvp`.
   - `funcionalidade`: leia `references/modo-funcionalidade.md`, `doc/produto/produto.md`,
     `PROGRESS.md` e o item citado do roadmap. Mais nada.
3. Receba as entradas. Há print, HTML, link de design ou concorrente? Leia `references/entradas-de-design.md`
   e **guarde o design no repositório antes de perguntar**: quem constrói só vê o que está em `doc/`. Tem
   tela e não veio design? Pergunte se existe, na primeira rodada.
4. Faça as rodadas do modo com `AskUserQuestion`: até 4 perguntas, a recomendada primeiro. Tire as
   perguntas de `references/banco-de-perguntas.md`, só da seção da rodada. Pule o que o dono já disse.
   Entre rodadas, até 5 linhas: o que entendeu e o que questiona.
5. Percorra `references/sinais-de-alerta.md` e trate o que aparecer. No modo inicial, corte o escopo com
   `references/corte-do-mvp.md`.
6. Monte o rascunho no scratchpad, com os arquivos de `templates/`, e chame o agente
   `critico-de-produto` com o caminho dele e a fase: `antes de lançar`, ou `no ar` se o MVP já foi
   entregue. Erro, corrija. Alternativa que muda escopo, público ou cobrança é do dono: mostre o "Contra"
   e leve tudo numa rodada só de `AskUserQuestion`, com o problema escrito em cada pergunta. `REPENSAR`
   volta ao passo 4, no elo que ele indicou, uma vez só. O dono manteve? Vai para "Hipóteses e riscos".
7. Mostre o resumo em até 15 linhas e **peça aprovação**. Sem o sim, nada é gravado em `doc/`.
8. Com o sim, grave como o arquivo do modo manda. Specs nascem por
   `node .claude/skills/briefing/scripts/nova-spec.mjs <nome> "<Título>"`. Preencha só a `spec.md`,
   seguindo `.claude/skills/spec/references/bons-criterios.md`, com as "Telas de referência" de
   `doc/produto/design/telas.md`. O script recusa aprovar spec de tela sem design ou `[SEM DESIGN]`.
9. Aprove as specs, com o sim que já recebeu:
   `node .claude/skills/implementar/scripts/marcar-status.mjs 001 002 ... aprovada`.
10. Atualize `PROGRESS.md` (fase, próximo passo e uma linha em "Últimas entregas"), faça o commit e
    rode `sai briefing`.
11. Diga o próximo comando: `/configurar` no modo inicial, `/plano NNN` na funcionalidade.

## Regras

- O dono pode lançar primeiro e analisar depois: não cobre KPI, meta, prazo nem prova de demanda.
- O que o dono não sabe vira `[A DEFINIR: ...]` no documento e um item em "Hipóteses e riscos".
- Commit: `docs(produto): registra briefing inicial` ou `docs(produto): decide <funcionalidade>`.
