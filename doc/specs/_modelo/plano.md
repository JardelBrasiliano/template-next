# Plano NNN. Título

> Spec: `doc/specs/NNN-nome/spec.md`. Escrito para quem nunca viu este código.

**Objetivo:** uma frase.
**Arquitetura:** 2 a 4 frases: camadas tocadas, de onde vem o dado, o que é reaproveitado.

## Restrições copiadas da spec

Valores exatos, textos exatos, RNxx por extenso. O executor não abre a spec.

## Foco de revisão

| Entrada que provavelmente falha | Teste que a cobre |
| --- | --- |
| | |

## Tarefas

### Tarefa 1: nome

- **Arquivos:** criar `...`; alterar `...`; testar `...`
- **Consome:** o que já existe e ela usa, com assinatura
- **Produz:** o que as próximas usam, com assinatura
- **Cobre:** CA1

1. [ ] Teste `nome do teste` em `...`, que afirma: ...
2. [ ] Rode `pnpm test <arquivo>`. Esperado: falha com ...
3. [ ] Implemente: ...
4. [ ] Rode `pnpm test <arquivo>`. Esperado: passa.
5. [ ] `pnpm lint` e `pnpm typecheck` verdes. Commit: `feat(escopo): ...`
