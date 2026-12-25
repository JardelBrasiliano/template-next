---
name: plano
description: Transforma uma spec aprovada em plano.md curto, com 3 a 5 tarefas. Use quando há spec aprovada sem plano, ou quando o pedido cita o número de uma spec para planejar. Não use sem spec (é /spec) nem para mudança de um arquivo só.
argument-hint: "[NNN]"
model: opus
---

# plano

O plano registra as decisões que o executor não tomaria sozinho. Spec: `$ARGUMENTS`.

1. `node .claude/skills/implementar/scripts/proxima-spec.mjs NNN`. Não está `aprovada`? Pare e diga.
2. Falta decisão que muda o resultado? Pergunte ao dono, numa rodada só.
3. Chame o agente `planejador` com `node .claude/skills/plano/scripts/pacote.mjs NNN` e as respostas. Ele grava o `plano.md`. Não leia
   código antes: quem lê é ele.
4. `node .claude/skills/implementar/scripts/bloco.mjs NNN`. Há `problemas`? Devolva ao agente uma vez, com
   a lista. Os que restam, confira com `references/autorrevisao.md`.
5. Mostre ao dono as tarefas, uma linha cada, e os riscos. **Peça aprovação.** No MVP, a do briefing vale.
6. Com o sim: commit `docs(specs): adiciona plano NNN`, e entregue num bloco para copiar: `/clear` e
   `/implementar NNN <cuidados que o dono citou>`.

O formato está em `doc/specs/_modelo/plano.md`, o tamanho das tarefas, em `references/granularidade.md`,
e o que mais escapa das revisões, em `references/falhas-comuns.md`. O pacote do passo 3 já traz os três.
