# Corte do MVP

## A regra

Até **5 specs**. Cada uma cabe numa sessão de trabalho e entrega algo que a pessoa consegue usar.

Uma spec é grande demais quando tem mais de 7 critérios de aceite, mais de 3 telas novas ou a palavra
"e" ligando duas entregas. Divida pelo que a pessoa faz, não por camada: "criar pedido" e "cancelar
pedido", nunca "banco" e "tela".

## Como cortar

Para cada funcionalidade, em ordem:

1. Sem ela, a pessoa consegue o resultado principal no primeiro uso? Sim: roadmap.
2. Dá para fazer à mão nas primeiras semanas? Sim: roadmap, com o gatilho "quando tomar mais de 1 hora
   por semana".
3. Ela serve à ação principal, ou está na coluna "No MVP" do objetivo? Não: roadmap ou descarte.
4. Existe versão menor que entrega a mesma coisa? Fique com a menor.

Costuma sair: notificação, relatório, exportação, painel de administração, tema, convite, busca com
filtros, importação, segundo tipo de usuário.

Não pode sair: login, se há dado por pessoa; estado de erro e de vazio; apagar a conta, se há dado
pessoal.

## Como ordenar

1. O que os outros usam vem antes (sessão, o primeiro cadastro).
2. Entre independentes, o mais arriscado primeiro: se for falhar, que falhe cedo.
3. A primeira spec com tela monta a base visual: tokens, casca e os componentes que o design repete. O
   dono aprova essa tela antes de as outras a copiarem.
4. Depois da spec 2, a pessoa já deve conseguir o resultado principal, ainda que feio.

Cada item cortado vira um arquivo no roadmap, com o gatilho que o traz de volta. Gatilho é um fato
observável ("10 pessoas pediram", "a lista passou de 200 itens"), não uma data.
