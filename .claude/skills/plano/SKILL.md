---
name: plano
description: Transforma uma spec aprovada em plano.md, com tarefas pequenas, testes e assinaturas, para quem nunca viu o código. Use quando há spec aprovada sem plano, ou quando o pedido cita o número de uma spec para planejar. Não use sem spec (é /spec) nem para mudança de um arquivo só.
argument-hint: "[NNN]"
model: opus
---

# plano

O plano registra as decisões que o executor não tomaria sozinho. Spec: `$ARGUMENTS`.

## Roteiro

1. `node .claude/skills/implementar/scripts/proxima-spec.mjs NNN`. Não está `aprovada`? Pare e diga.
2. Entre em plan mode, se a sessão permitir, para as perguntas. Pergunte só o que a spec não decide e
   muda o resultado.
3. Saia do plan mode e chame o agente `planejador` com o caminho da `spec.md` e as respostas. Ele
   grava o `plano.md`.
4. Confira o resumo dele. Pergunta em aberto? Resolva com o dono e devolva ao agente.
5. Mostre ao dono as tarefas, uma linha cada, os riscos e a recomendação de execução. **Peça
   aprovação.** No MVP, a aprovação do briefing vale como ela.
6. Com o sim: commit `docs(specs): adiciona plano NNN`, e sugira `/implementar NNN`.

## O que o plano tem

Formato em `doc/specs/_modelo/plano.md`.

- **Cabeçalho:** objetivo, arquitetura, restrições copiadas da spec com os valores exatos, RNxx por
  extenso.
- **Foco de revisão:** as entradas que provavelmente falham, cada uma ligada a um teste.
- **Tarefas:** a menor unidade com ciclo de teste próprio. Cada uma traz arquivos, o que consome e
  produz (com assinatura), os passos (teste falhando → ver falhar → implementar → ver passar →
  commit) e o comando de verificação com a saída esperada.

Para o tamanho das tarefas, leia `references/granularidade.md`. Antes de entregar, percorra
`references/autorrevisao.md`.

## Regras

- Cerimônia proporcional: spec pequena, plano de uma tela. A aprovação nunca é pulada.
- O plano não traz o código pronto. Traz assinatura, valores, nomes e textos exatos.
- Configuração e documentação entram na tarefa que precisa delas, não numa tarefa própria.
- Execução: **subagentes** se há 4 tarefas ou mais, ou se um erro sai caro; **na sessão** se são
  poucas e simples.
