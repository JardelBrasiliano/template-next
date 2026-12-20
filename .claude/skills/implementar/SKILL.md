---
name: implementar
description: Constrói specs aprovadas do começo ao fim, com plano, testes, revisão e um commit por tarefa. Use com mvp, para todas as do MVP em ordem, ou com o número de uma spec. Não use para spec em rascunho nem para ajuste avulso.
argument-hint: "[mvp | NNN]"
disable-model-invocation: true
model: sonnet
hooks:
  Stop:
    - hooks:
        - type: command
          command: node "${CLAUDE_PROJECT_DIR}/.claude/hooks/verifica-antes-de-parar.mjs"
          timeout: 120
---

# implementar

Pedido: `$ARGUMENTS`. A primeira palavra é o alvo (`mvp` ou `NNN`); o resto, se houver, são
instruções do dono para esta execução e valem junto com a spec, sem ampliar o escopo. Você coordena: os
agentes leem e escrevem, e você guarda só os resumos.

## Preparação

1. `node .claude/skills/implementar/scripts/proxima-spec.mjs <mvp|NNN>`.
2. Branch: `mvp` para o MVP; `feat/NNN-nome`, a partir da `dev`, para uma spec. Com mudança sem commit
   que não é desta spec, pare e pergunte.
3. Retomando? O `plano.md` mostra os passos marcados, e o `git log`, os commits. Continue da próxima
   tarefa.

## Para cada spec

Leia `references/ciclo-por-spec.md` uma vez e siga a sequência:

1. sem plano → `planejador`;
2. cada tarefa → `implementador` → checks → **um commit**;
3. `testador`;
4. `pnpm lint`, `pnpm typecheck`, `pnpm test` (e `pnpm build` na última spec);
5. `revisor`.

BLOQUEADO ou check vermelho volta ao `implementador`, com os achados. **No máximo 2 voltas.**

Fechou a spec: `marcar-status.mjs NNN concluída`, uma linha em "Últimas entregas" do `PROGRESS.md`
(`- AAAA-MM-DD: spec NNN, o que a pessoa já consegue fazer`), próximo passo em dia,
`node scripts/rotacionar-progresso.mjs` e commit.

No modo `mvp`, siga direto para a próxima, **sem parar entre elas**, até `proxima` vir `null`.

## Quando parar

Vai parar? Leia `references/quando-parar.md`. Em resumo: check que falha após 2 voltas, segredo,
decisão fora da spec, mudança destrutiva de dado, algo fora do escopo.

## Regras

- Um commit por tarefa, no formato da skill `commit`, com lint e tipos verdes.
- Nunca faça push. Nunca pule verificação.
- Não resolva sozinho o que a spec não diz.

## Entrega

Até 20 linhas: specs concluídas, commits, veredito do revisor, o que não foi testado, riscos, o que
testar à mão. Fecha com os comandos para o dono:

```
git push -u origin <branch>
gh pr create --base dev --title "<título>"
```

O fluxo tem login, e-mail, pagamento ou sessão? Sugira `/roteiro-manual` em uma linha.
