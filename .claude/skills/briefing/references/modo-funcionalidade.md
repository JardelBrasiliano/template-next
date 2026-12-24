# Modo funcionalidade: ideia nova num produto que existe

Até 2 rodadas.

## Antes: o que o funil diz

Só com `funil: true` no passo 2. Rode `pnpm funil` e leve à rodada 1 a maior queda: a ideia mexe nesse
passo? Copie as linhas que pesaram para o rascunho, que o crítico não roda comando. É pista, não prova: o
dono pode seguir contra o número. O comando falhou? Diga em uma linha o que ele pediu e siga sem ele.

## Rodada 1: vale a pena?

Fecha: por que agora, o que ela melhora no objetivo de `produto.md` (chegar gente, usar, voltar, pagar,
aprender, cumprir o combinado), quem pediu e o que fazem sem isso, com qual regra (RNxx) ou tela existente
conflita. Palpite do dono é motivo válido: registre como hipótese.

Não ajuda o objetivo? Diga, e proponha o que ajudaria mais pelo mesmo esforço. O `produto.md` não tem o
**Tipo** do objetivo? Pergunte nesta rodada e grave.

## Rodada 2: qual é a menor versão?

Fecha: o que entra na primeira versão, o que fica para depois, custo contra valor. Leve a sua
recomendação de saída.

## As três saídas

Toda saída começa com uma linha nova em `doc/produto/decisoes.md`.

| Saída | Quando | O que fazer |
| --- | --- | --- |
| **Entra agora** | ajuda o objetivo e cabe em até 3 specs | branch `feat/NNN-nome` a partir da `dev`; specs criadas e aprovadas; item do roadmap com `status: em spec` |
| **Adia** | vale, mas depende de outra coisa ou há algo melhor agora | branch `produto/<slug>`; item no roadmap com o **gatilho** que o traz de volta |
| **Descarta** | não ajuda o objetivo, ou custa mais do que vale | branch `produto/<slug>`; a linha de `decisoes.md` diz o motivo, para a ideia não voltar do zero |

A mudança altera objetivo, ação principal ou regra de negócio? Atualize `produto.md` no mesmo commit.

Ao adiar ou descartar, entregue os comandos para o dono abrir o PR:
`git push -u origin produto/<slug>` e `gh pr create --base dev`.
