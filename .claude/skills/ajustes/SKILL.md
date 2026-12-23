---
name: ajustes
description: Faz uma rodada de ajustes numa spec já entregue, a partir do feedback do dono, com um agente só. Use quando o dono pede mudança de tela ou de comportamento pequeno depois do /implementar. Não use para funcionalidade nova (é /spec) nem para mudar critério de aceite (é /spec reabrir).
argument-hint: "NNN [o que mudar]"
disable-model-invocation: true
model: sonnet
hooks:
  Stop:
    - hooks:
        - type: command
          command: node "${CLAUDE_PROJECT_DIR}/.claude/hooks/verifica-antes-de-parar.mjs"
          timeout: 120
---

# ajustes

Pedido: `$ARGUMENTS`. A primeira palavra é a spec (`NNN`); o resto é o feedback do dono. **Uma rodada por
sessão.** Você coordena e não abre código: quem lê e escreve é o `implementador`.

Você é um modelo Opus? O comando foi colado, não digitado. Peça para o dono digitar `/ajustes NNN`.

## Montar a rodada

1. `node .claude/skills/ajustes/scripts/ajustes.mjs NNN`. Tem rodada pendente? Vá ao passo 4.
2. Separe o feedback em itens: o que muda, nas palavras do dono, a rota e a imagem do design
   (`doc/produto/design/telas.md`). Fica de fora, e você diz ao dono:
   - item que muda critério de aceite ou regra RNxx: `/spec reabrir NNN`;
   - item que pede biblioteca: o dono digita `/dependencia <pacote>` antes, e o item espera;
   - pergunta ("isso vem do banco?"): responda com um `grep`, sem virar item;
   - mais de 5 itens: o dono escolhe os 5 desta rodada; o resto fica para a próxima.
3. `ajustes.mjs NNN nova` abre a rodada. Preencha os itens com `Edit`, rode `ajustes.mjs NNN` até
   `problemas` vazio, mostre ao dono e **peça o ok**.

## Fazer

4. Branch: a da spec, se ela ainda não foi para a `dev`; senão, `fix/NNN-ajustes` a partir da `dev`.
5. Um `implementador` com `node .claude/skills/ajustes/scripts/ajustes.mjs NNN pacote R`. O dono pede
   mudança no que ele fez? `SendMessage` ao mesmo agente, não um novo.
6. `pnpm lint`, `pnpm typecheck` e `pnpm test`, com a saída cortada (`| tail -20`).
7. Mudou tela? `node scripts/design.mjs foto /rota --largura=<a da imagem>` e mostre ao dono os caminhos.
   Não abra as imagens e não chame o `revisor`: quem julga o ajuste é quem pediu.
8. `ajustes.mjs NNN --feita R`, "Próximo passo" do `PROGRESS.md` em dia, e um commit com o
   `ajustes.md`: `fix(escopo): ajustes da rodada R da spec NNN`.

## Fechar

**Pare aqui.** Até 8 linhas: o que mudou em cada item, o commit, os checks e o que testar à mão. Mais
feedback? `/clear` e depois `/ajustes NNN`. Nunca faça push.
