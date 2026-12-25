---
name: configurar
description: Aplica o nome do projeto e liga ou desliga os módulos do template. Use uma vez, depois do /briefing inicial, ou para ligar mais tarde um módulo que volta. Não use para mudar regras nem skills (é /contexto).
argument-hint: "[nome-do-projeto]"
disable-model-invocation: true
model: sonnet
---

# configurar

1. `node .claude/scripts/skill-ativa.mjs entra configurar`. No fim, ou se parar, `sai configurar`.
2. Confira a branch: precisa ser a `mvp`, ou outra de trabalho. Na `main` ou na `dev`, crie uma a
   partir da `dev`.
3. Leia `.projeto.json` e a seção "Módulos" de `doc/produto/mvp.md`, se existir.
   - Há decisão: mostre a tabela e peça confirmação.
   - Não há: leia `references/modulos.md` e pergunte numa rodada só, com a recomendação e a
     consequência de cada módulo. Inclua o nome do projeto (minúsculas, números e hífen).
4. Simule: `node scripts/configurar.mjs --nome=<nome> --<modulo>=<true|false> ... --dry-run`. Passe só
   os módulos que mudam. Mostre quantos arquivos saem e **avise que módulo removido não volta**, menos
   o que tem "sim" em "Volta depois?", em `references/modulos.md`. Desligar um que volta apaga o que o
   projeto mudou nos arquivos dele. Espere o sim.
5. Rode sem `--dry-run`. O script instala as dependências e registra a ADR dos módulos.
6. Rode `pnpm lint`, `pnpm typecheck` e `pnpm test`. Falhou? Corrija antes de seguir. Só ligou ou desligou
   um módulo num projeto em andamento? Faça o commit `chore: liga o módulo <nome>` e pare aqui.
7. `LICENSE`: pergunte o nome do titular e acrescente `Copyright (c) <ano> <titular>` abaixo da linha do
   template, que fica: a MIT exige. Titular igual? Não mude.
8. Atualize `PROGRESS.md`: fase "MVP em construção", próximo passo
   "/clear e digitar /implementar mvp". Rode `sai configurar`.
9. Commit: `chore: configura o projeto`. Diga o próximo passo.
