# Onde colocar

Desça a lista e pare no primeiro que serve. Do mais barato ao mais caro.

1. **Dá para conferir por máquina?** ESLint, teste, hook ou `scripts/travas/`. Custo zero de contexto,
   e não depende de a IA lembrar.
2. **É regra de como o código é feito?** `doc/tecnico/`, com `/adr`. Só é lida na tarefa do assunto.
3. **É sobre o produto?** `doc/produto/`, com `/briefing`.
4. **É detalhe de um passo de uma skill?** `references/` dela. Só é lido quando o passo chega.
5. **É uma estrutura para preencher?** `templates/` da skill.
6. **É trabalho mecânico** (numerar, contar, validar)? `scripts/` da skill, com saída de uma linha.
7. **É um procedimento com passos?** Uma skill. Só a descrição fica sempre no contexto. Quem dispara é
   sempre o dono? `disable-model-invocation: true`, e nem a descrição pesa.
8. **Serve a 2+ skills ou agentes?** `.claude/references/`.
9. **Vale em toda tarefa, e a IA erra sem ela?** `CLAUDE.md`. Uma linha. Para entrar uma, procure uma
   que possa sair.

## Não entra em lugar nenhum

- O que o código, o `package.json` ou o git já dizem.
- Estado do projeto: é o `PROGRESS.md`.
- Conselho genérico ("escreva código limpo").
- Regra criada por um erro que aconteceu uma vez só.

## Sinais de que está no lugar errado

| Sinal | Mude para |
| --- | --- |
| `CLAUDE.md` explica o porquê | a ADR |
| `SKILL.md` com tabela longa ou exemplo | `references/` |
| A mesma regra em dois arquivos | um só; o outro aponta |
| Uma referência manda ler outra | o `SKILL.md`, que aponta para as duas |
| Descrição de skill que conta como ela funciona | só quando usar e quando não usar |
