# Ciclo de uma spec

Passe caminhos e comandos aos agentes, nunca conteúdo colado. Guarde só o resumo de cada um.

| Passo | Agente | Passe | Espere |
| --- | --- | --- | --- |
| Plano | `planejador` | `node .claude/skills/plano/scripts/pacote.mjs NNN` e os cuidados do dono que valem para ela | tarefas, riscos, perguntas |
| Cada grupo | `implementador` | `node .claude/skills/implementar/scripts/bloco.mjs NNN <grupo>` | FEITA ou PARADA, critério → teste |
| Revisão | `revisor` | caminhos da `spec.md` e do `plano.md`, base do diff, pares foto e design | veredito e a linha `Revisado:` |

Um grupo por vez, em ordem. O pedido ao agente cabe em 3 linhas: ele já sabe o ciclo.

`bloco.mjs NNN` lista em `grupos` as tarefas que vão para o mesmo agente: `["1 2", "3"]` são dois agentes.
Não junte outras. Voltou pela metade, no limite de turnos? `SendMessage` ao mesmo agente para terminar.

## Conferir o plano

`bloco.mjs NNN` lista `problemas`: tamanho, número de tarefas, critério sem tarefa, imagem que não existe.
Devolva a lista ao `planejador` uma vez só. Sobrou só tamanho? Siga assim mesmo.

Plano feito aqui? Commit `docs(specs): adiciona plano NNN` antes da primeira tarefa: concluir exige o plano
no git.

**Plano antigo, com mais de 5 tarefas:** siga os `grupos` e não refaça o plano.

**Plano com até 2 tarefas simples:** faça na própria sessão, com o mesmo pacote.

## Depois de cada grupo

1. `git status --short`: só mudaram os arquivos do grupo?
2. `node .claude/skills/implementar/scripts/bloco.mjs NNN --feita <grupo>`.
3. Um commit, com a mensagem do plano. Duas tarefas? A da principal, e a outra no corpo. O
   pre-commit roda as travas; o agente já rodou lint e tipos.

## Pedido que continua o anterior

O dono pede uma mudança no que um agente acabou de fazer, nos mesmos arquivos? Mande por `SendMessage` ao
mesmo agente, com o ID que veio no resultado dele. Ele já tem o contexto; um agente novo leria tudo de novo.
Assunto novo ou outros arquivos: agente novo.

## Base do diff

Anote o hash antes da primeira tarefa da spec. Perdeu? É o commit anterior ao que traz o `plano.md`.

## Volta de correção

1. Junte os achados Crítico e Alto e os checks vermelhos numa lista só.
2. Um `implementador` novo recebe a lista, não o pacote. Commit: `fix(escopo): ...`.
3. Rode os checks e confira cada achado você mesmo, pelo teste novo ou pela foto nova. Chame o `revisor`
   de novo só se havia **Crítico**. A linha `Revisado:` vai para o commit como veio, uma por revisão:
   o `/auditar` lê a correção que ela não cobre.
4. **No máximo 2 voltas.** Ainda falha: pare.

Médio e Baixo não seguram a spec. Corrija os de uma linha; o resto vai para o relatório.

## Contexto

Você não abre imagem: quem compara foto e design é o `revisor`, e a imagem fica no seu contexto até o fim.

Perdeu o fio depois de uma compactação? `bloco.mjs NNN` e `git log --oneline -10` dizem onde você está.
