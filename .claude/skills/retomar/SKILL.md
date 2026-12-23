---
name: retomar
description: Diz onde o projeto parou e qual é o próximo comando, em poucas linhas. Use no começo de uma sessão, depois de /clear, ou quando perguntarem onde paramos. Não use para revisar código nem para listar o roadmap.
---

# retomar

1. Rode `node .claude/skills/retomar/scripts/resumo.mjs`.
2. Há arquivo sem commit? Veja `git diff --stat` e diga, em uma linha, o que parece ser.
3. Responda em até 6 linhas: onde parou, o que falta, o bloqueio, e **um** próximo comando.

O script já diz a tarefa em que parou e o comando para continuar. Não leia mais nada e não comece a trabalhar: o dono escolhe. O `PROGRESS.md` contradiz o git? Diga, e
confie no git.
