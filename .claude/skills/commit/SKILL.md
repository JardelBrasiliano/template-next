---
name: commit
description: Sugere a mensagem de commit em Conventional Commits, com assunto em português e até 72 caracteres. Use quando pedirem mensagem de commit ou terminarem uma mudança feita à mão. Só entrega o texto, sem commitar. Não use para descrição de PR.
---

# commit

1. Leia `git status --short` e `git diff --staged`. Sem nada em stage, use `git diff` e avise que falta
   o `git add`.
2. Escreva `<tipo>(<escopo>): <assunto>`:
   - **tipo:** `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`, `perf`, `ci`, `build`;
   - **escopo:** opcional, o domínio ou a área (`pedidos`, `design-system`, `doc`);
   - **assunto:** em português, presente, sem ponto final. O cabeçalho inteiro cabe em **72
     caracteres**.
   - **corpo:** opcional, até 3 linhas, com o porquê.
3. Entregue o texto num bloco de código. Não rode `git commit`: aqui, quem faz é o dono.

As skills `briefing`, `configurar`, `spec`, `plano` e `implementar` commitam sozinhas, neste formato.

## Casos que mudam a resposta

- **Diff com duas mudanças sem relação:** sugira dois commits e quais arquivos vão em cada um.
- **Quebra contrato:** `!` depois do tipo e uma linha `BREAKING CHANGE:` no corpo.
- **Toca `doc/tecnico/` ou traz dependência nova:** lembre da ADR no mesmo commit.
- **Há segredo, `.env` ou arquivo gerado no diff:** avise antes de qualquer sugestão.

Na dúvida, veja `references/exemplos.md`.
