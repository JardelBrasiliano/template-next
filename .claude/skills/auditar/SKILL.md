---
name: auditar
description: Confere a branch antes do PR, lendo só o que o revisor ainda não viu. Com o argumento producao, confere a segurança do que vai da dev para a main. Use antes de abrir um PR ou quando pedirem para auditar a branch. Não corrige, e não use para revisar um arquivo a fundo (é /revisar-codigo).
argument-hint: "[branch base, padrão dev | producao [tudo]]"
model: sonnet
---

# auditar

Só relata. Nunca edita. Você coordena e não abre código: quem lê é o `revisor`.

1. `node .claude/skills/auditar/scripts/alcance.mjs $ARGUMENTS`. Deu erro? Mostre a mensagem e pare.
2. Com a base que o passo 1 mostrou e a saída cortada (`| tail -20`), rode em paralelo:
   `node scripts/travas/todas.mjs --range <base>...HEAD`, `pnpm lint` e `pnpm typecheck`.
3. "Nada para ler"? **Não abra agente** e vá ao passo 5.
4. Abra um `revisor`, com este pedido e mais nada:

   ```
   Siga o roteiro .claude/skills/auditar/<roteiro>
   Os arquivos: node .claude/skills/auditar/scripts/alcance.mjs <os mesmos argumentos>
   ```

   O roteiro é `references/seguranca.md` com `producao`, e `references/auditoria.md` sem. O segundo se
   apoia em `references/regras-por-categoria.md`. Não leia nenhum dos três.
5. Responda nesta ordem: os avisos do passo 1; os checks que falharam; o relatório do `revisor` como
   veio, sem resumir. A última linha é o veredito. Check vermelho é **BLOQUEADO**. Nada para ler e tudo
   verde é **APROVADO**, e você diz que nenhum agente foi aberto.
