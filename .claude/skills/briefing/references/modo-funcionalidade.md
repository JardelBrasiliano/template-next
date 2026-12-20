# Modo funcionalidade: ideia nova num produto que existe

Até 2 rodadas.

## Rodada 1: vale a pena?

Fecha: por que agora, qual KPI de `produto.md` move e em quanto, quem pediu e o que fazem sem isso,
com qual regra (RNxx) ou tela existente conflita.

Não move nenhum KPI? Diga isso. Ou o KPI está errado, e muda primeiro, ou a ideia espera.

## Rodada 2: qual é a menor versão?

Fecha: o que entra na primeira versão, o que fica para depois, custo contra valor. Leve a sua
recomendação de saída.

## As três saídas

Toda saída começa com uma linha nova em `doc/produto/decisoes.md`.

| Saída | Quando | O que fazer |
| --- | --- | --- |
| **Entra agora** | move um KPI e cabe em até 3 specs | branch `feat/NNN-nome` a partir da `dev`; specs criadas e aprovadas; item do roadmap com `status: em spec` |
| **Adia** | vale, mas depende de outra coisa ou de prova | branch `produto/<slug>`; item no roadmap com o **gatilho** que o traz de volta |
| **Descarta** | não move KPI, ou custa mais do que vale | branch `produto/<slug>`; a linha de `decisoes.md` diz o motivo, para a ideia não voltar do zero |

A mudança altera objetivo, KPI ou regra de negócio? Atualize `produto.md` no mesmo commit.

Ao adiar ou descartar, entregue os comandos para o dono abrir o PR:
`git push -u origin produto/<slug>` e `gh pr create --base dev`.
