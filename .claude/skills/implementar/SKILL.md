---
name: implementar
description: Constrói uma spec aprovada do começo ao fim, com plano, testes, conferência visual e revisão. Use com mvp, para a próxima do MVP, ou com o número de uma spec. Não use para spec em rascunho nem para ajuste avulso.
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

Pedido: `$ARGUMENTS`. A primeira palavra é o alvo (`mvp` ou `NNN`). O resto é instrução do dono para esta
execução e não amplia o escopo. **Uma spec por sessão.** Você coordena e guarda só os resumos.

Você é um modelo Opus? Então o comando foi colado, não digitado, e a sessão vai gastar bem mais. Pare e
peça para o dono digitar `/implementar <alvo>` ou rodar `/model sonnet`.

## Preparação

1. `node .claude/skills/implementar/scripts/proxima-spec.mjs <mvp|NNN>`. No modo `mvp`, leia também
   `doc/produto/prompt-mvp.md`, se existir: são os cuidados do dono.
2. Branch: `mvp` para o MVP; `feat/NNN-nome`, a partir da `dev`, para uma spec. Com mudança sem commit
   que não é desta spec, pare e pergunte.
3. Tem plano? `node .claude/skills/implementar/scripts/bloco.mjs NNN` mostra o que falta. Continue daí.

## A spec

Leia `references/ciclo-por-spec.md` e siga:

1. sem plano → `planejador` → confira com `bloco.mjs NNN`;
2. cada item de `grupos` → `implementador` → **um commit**;
3. `pnpm lint`, `pnpm typecheck`, `pnpm test` (e `pnpm build` na última spec);
4. tem tela? `references/conferencia-visual.md`;
5. `revisor`, **uma vez**.

## Fechar

1. `marcar-status.mjs NNN concluída` (apaga o plano; a spec técnica sai inteira, e o porquê vai no corpo do
   commit), uma linha em "Últimas entregas" do `PROGRESS.md`
   (`- AAAA-MM-DD: spec NNN, o que a pessoa já consegue fazer`), próximo passo em dia,
   `node scripts/rotacionar-progresso.mjs` e commit, com a linha `Revisado:` do `revisor` no corpo.
2. **Pare aqui**, mesmo no modo `mvp`: depois do `concluída`, a trava recusa agente novo nesta sessão.
   Até 12 linhas: o que a pessoa já faz, commits, veredito, o que não foi testado, o que testar à mão.
3. Diga como seguir. Ajuste no que ficou pronto: `/clear` e `/ajustes NNN <o que mudar>`; em spec técnica, `/spec`. Falta spec no
   MVP: `/clear` e depois digitar `/implementar mvp`. Era a última do MVP? Lembre de `pnpm mvp:limpar`,
   que lista os arquivos do MVP e o código sem uso, e só apaga com `--aplicar`. Acabou: `/clear`,
   `/auditar`, e o dono roda:

   ```
   git push -u origin <branch>
   gh pr create --base dev --title "<título>"
   ```

Login, e-mail, pagamento ou sessão no fluxo? Sugira `/roteiro-manual` em uma linha.

## Regras

- Um commit por grupo de tarefas, no formato da skill `commit`, com lint e tipos verdes. Nunca faça push.
- Não abra código nem o plano inteiro: isso é dos agentes. Saída de comando sempre cortada (`| tail -20`).
- Vai parar no meio? Leia `references/quando-parar.md`. Não resolva sozinho o que a spec não diz.
