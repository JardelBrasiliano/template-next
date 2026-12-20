# Ciclo de uma spec

Passe caminhos aos agentes, nunca conteúdo colado. Guarde só o resumo de cada um.

| Passo | Agente | Passe | Espere |
| --- | --- | --- | --- |
| Plano | `planejador` | caminho da `spec.md` | caminho do plano, tarefas, perguntas |
| Tarefa N | `implementador` | caminho do `plano.md`, número N | FEITA ou PARADA, arquivos, saída dos testes |
| Testes | `testador` | caminho da `spec.md`, arquivos mudados | critério → teste → resultado |
| Revisão | `revisor` | caminhos da `spec.md` e do `plano.md`, base do diff | relatório e veredito |

## Depois de cada tarefa

1. Confira com `git status` que só mudaram os arquivos da tarefa.
2. Rode `pnpm lint` e `pnpm typecheck`.
3. Commit, com a mensagem do plano.

## Base do diff

- Spec avulsa: `dev`.
- MVP: o commit anterior à primeira tarefa desta spec. Anote o hash ao começar. Com `dev` como base, o
  revisor releria as specs anteriores a cada volta.

## As voltas

1. Junte os achados Crítico e Alto do `revisor` e os checks vermelhos numa lista só.
2. Chame um `implementador` novo com o plano e a lista. Commit: `fix(escopo): ...`.
3. Rode os checks e o `revisor` de novo, só sobre o que mudou.
4. Duas voltas e ainda falha: pare.

Médio e Baixo não seguram a spec. Corrija os de uma linha; o resto vai para o relatório final.

## Tarefa pequena

Plano com até 3 tarefas simples pode ser feito na própria sessão, sem `implementador`. O `testador` e o
`revisor` continuam: quem escreveu não é quem revisa.

## Contexto

O `PROGRESS.md` em dia permite continuar depois de `/clear` ou de uma compactação. Perdeu o fio? Releia
o `PROGRESS.md` e o `plano.md` da spec atual antes de qualquer ação.
