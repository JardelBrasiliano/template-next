---
name: spec
description: Escreve a spec de uma funcionalidade pequena ou tarefa técnica já decidida, com critérios de aceite verificáveis, e para para aprovação. Use quando pedirem algo novo que não tem spec, ou para reabrir uma aprovada. Não use se ainda se discute se vale a pena (é /briefing) nem para correção de um arquivo.
argument-hint: "[funcionalidade] | reabrir NNN"
---

# spec

Pedido: `$ARGUMENTS`. A spec diz **o quê**; o como fica no plano.

## Spec nova

1. Cabe aqui? Mais de 3 telas, regra de negócio nova ou dúvida sobre valor: pare e sugira `/briefing`.
2. Na `main` ou na `dev`, crie a branch `feat/NNN-nome` a partir da `dev`.
3. Leia no máximo: um documento de `doc/tecnico/` do assunto, a spec mais parecida e, de
   `doc/produto/produto.md`, o "Objetivo" e a seção da regra de negócio, se houver.
4. Pergunte o que muda o resultado, até 3 perguntas numa rodada só, com recomendação. Viu uma versão
   menor, ou algo que ajuda mais o objetivo pelo mesmo esforço? Uma das perguntas é essa.
5. `node .claude/skills/briefing/scripts/nova-spec.mjs <nome> "<Título>"`.
6. Preencha a `spec.md`. Para os critérios, leia `references/bons-criterios.md`. Preencha
   "Telas de referência" com as imagens de `doc/produto/design/telas.md`; tela nova sem imagem, pergunte ao
   dono se há design. Tarefa técnica? Use as frases do modelo: ela sai do repositório ao concluir.
7. Mostre objetivo, critérios, fora do escopo e se a spec fica ou sai ao concluir. **Pare e peça aprovação.**
8. Com o sim: `node .claude/skills/implementar/scripts/marcar-status.mjs NNN aprovada`, commit
   `docs(specs): adiciona spec NNN`, e sugira `/plano NNN`.

## Reabrir NNN

Spec aprovada é congelada, porque o plano e o código saíram dela.

1. Pergunte o motivo e o que muda.
2. `node .claude/skills/implementar/scripts/marcar-status.mjs NNN rascunho --motivo="..."`. O motivo
   vai para o "Histórico".
3. Edite, mostre a diferença e peça aprovação de novo. Com o sim, marque `aprovada`.
4. O plano voltou junto? Diga quais tarefas mudam. Sugira `/plano NNN`.
