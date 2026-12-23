# Tamanho de uma tarefa

Cada tarefa abre um agente novo, que começa do zero. Tarefa demais é o que mais encarece uma spec;
tarefa grande demais não cabe na cabeça de um agente. O ponto certo é **3 a 5 por spec**, cada uma com
entrega que se testa e que vira um commit.

## Divisão comum

1. **Dado:** o banco ou a fonte, o contrato, o service e o cálculo, com testes.
2. **Tela principal:** a lista ou a página, com vazio, erro e carregamento.
3. **Ação:** o formulário ou o fluxo que grava.
4. **Bordas:** só se há regra difícil que não coube nas outras.

Spec só de tela ou só de dado tem 1 ou 2 tarefas.

## Grande demais

- Mais de 10 arquivos de produção, ou mais de 4 critérios de aceite.
- Mistura banco e tela.

## Pequena demais

- Não tem teste próprio: "cria os tipos", "adiciona a chave de cache", "escreve o TSDoc".
- Toca os mesmos arquivos da tarefa anterior. Junte.
- Token, casca e componente de base são **uma** tarefa, não uma por componente.

## Ordem

Dado primeiro, depois o caminho principal visível. O que é arriscado sobe na fila.
