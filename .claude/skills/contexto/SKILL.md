---
name: contexto
description: Única porta para mudar CLAUDE.md, .claude/ e .mcp.json, escolhendo o lugar mais barato em tokens. Use para criar ou mudar regra, skill, agente, hook ou servidor MCP. Não use para regra técnica do código (é /adr).
argument-hint: "[o que mudar]"
disable-model-invocation: true
---

# contexto

Cada linha daqui é lida em toda sessão, por todo mundo. Pedido: `$ARGUMENTS`

1. `node .claude/scripts/skill-ativa.mjs entra contexto`. O Claude Code vai pedir o ok do dono: é
   proposital. No fim, ou se parar, `sai contexto`.
2. `node scripts/travas/check-orcamento.mjs`. Guarde a tabela: é o "antes".
3. Questione: que erro real esta mudança evita? Um hook, um teste ou o ESLint não resolveriam sem
   gastar contexto? Uma regra que já existe não cobre?
4. Escolha o lugar com `references/onde-colocar.md`. Proponha o mais barato, mesmo que o pedido cite
   outro, e diga por quê.
5. Mostre o texto exato, o que sai para ele entrar e o custo estimado (caracteres ÷ 4). **Peça
   aprovação.**
6. Aplique e rode `check-orcamento.mjs` de novo. Estourou? Corte aqui, não aumente o limite.
7. Mostre antes e depois. Commit: `chore(claude): ...`.

## Regras

- Servidor MCP novo: pese o custo das ferramentas dele, peça aprovação e acrescente o nome em
  `orcamento.mcpAprovados`, em `.claude/travas/travas.json`.
- Mudar limite ou afrouxar trava só com pedido explícito do dono, e com ADR.
- Skill nova: descrição com quando usar e quando não usar, `SKILL.md` só com o roteiro, detalhe em
  `references/`, trabalho mecânico em `scripts/`. Etapa que pede julgamento leva `model: opus`; a
  mecânica, `model: sonnet`. O campo só vale quando o dono digita o comando.
- Mudar o `CLAUDE.md` no meio de uma sessão invalida o cache de prompt: a próxima resposta sai mais
  cara. Avise, e prefira fazer isso no fim.
