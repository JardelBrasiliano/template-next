---
name: dependencia
description: Avalia um pacote npm, pede aprovação e só então instala, com ADR. Use quando faltar uma biblioteca ou a trava de dependência bloquear. Não use para atualizar versão de pacote que já está no projeto.
argument-hint: "<pacote>"
disable-model-invocation: true
---

# dependencia

Pacote: `$ARGUMENTS`

1. `node .claude/scripts/skill-ativa.mjs entra dependencia`. No fim, `sai dependencia`.
2. **Precisa mesmo?** Procure no `package.json`, na plataforma (`Intl`, `URL`, `<dialog>`,
   `crypto.randomUUID`) e em `doc/tecnico/tecnologia.md`. Já dá para fazer sem ele em até umas 30
   linhas? Recomende isso.
3. Confira no npm, sem responder de memória:
   `npm view <pacote> version license time.modified dependencies repository.url deprecated`.
4. Avalie com `references/criterios.md` e mostre a tabela: critério, o que encontrou, ok ou alerta.
5. Pergunte com `AskUserQuestion`: instalar, usar a alternativa, ou não fazer. A sua recomendação vem
   primeiro.
6. Só com o sim:
   `node .claude/skills/dependencia/scripts/adicionar.mjs <pacote> [--dev] --aprovado`. O Claude Code
   pede o ok do dono de novo: é proposital.
7. O pnpm recusou por ser versão muito nova? Use a anterior. Não afrouxe a regra.
8. Registre com a skill `adr`: "Usa <pacote> para <finalidade>", com as alternativas. Acrescente a
   linha em `doc/tecnico/tecnologia.md`.
9. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Commit: `build: adiciona <pacote>`.
