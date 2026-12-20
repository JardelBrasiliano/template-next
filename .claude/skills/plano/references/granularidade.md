# Tamanho de uma tarefa

Uma tarefa é a menor entrega que tem teste próprio e que alguém aprovaria sozinha. Ela compila, passa
nos checks e vira um commit.

## Grande demais

- "Cria a tela de pedidos": são o service, a lista, o vazio, o filtro.
- Tem mais de 5 arquivos de produção, ou mais de 3 critérios de aceite.
- O título precisa de "e".
- Se falhar no meio, não dá para aproveitar a metade.

Divida pelo comportamento: "lista os pedidos", "mostra o vazio", "filtra por situação".

## Pequena demais

- "Cria o arquivo de tipos": não tem teste que falhe. Junte com a leitura que usa o tipo.
- "Adiciona a chave de cache", "instala a pasta", "escreve o TSDoc": são passos, não tarefas.
- O commit sozinho não faria sentido para quem lê o histórico.

## Boa

> **Tarefa 2: lista os pedidos, do mais novo ao mais antigo.** Cria `features/pedidos/Lista/` com
> `Loading` e `Empty`. Consome `ordersQueries.list()`. Cobre CA1 e CA2. Teste: com 2 pedidos, o mais
> novo vem primeiro; com nenhum, aparece "Você ainda não fez pedidos".

## Ordem

1. Dado e contrato primeiro: é o que as telas consomem.
2. Depois o caminho principal, visível.
3. Vazio, erro e limites.
4. O que é arriscado sobe na fila, mesmo fora dessa ordem.
