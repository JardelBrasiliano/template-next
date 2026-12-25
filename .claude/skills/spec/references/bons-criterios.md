# Critérios de aceite que dão para verificar

Formato: "Dado [estado], quando [ação], então [resultado que se vê]". Cada um vira ao menos um teste.

## Teste rápido

- Duas pessoas, lendo só ele, concordariam se passou ou não?
- Tem o valor exato: número, texto, prazo?
- Fala do que a pessoa vê, e não de como o código faz?

## Bons e ruins

| Ruim | Por quê | Bom |
| --- | --- | --- |
| A lista carrega rápido | sem número | Dado 200 pedidos, quando abro a lista, então vejo os 20 mais novos e o botão "Ver mais" |
| Valida o e-mail | não diz o que acontece | Dado um e-mail sem "@", quando saio do campo, então leio "Digite o e-mail completo, como nome@exemplo.com" |
| Usa cache | é implementação | Dado que voltei à lista em menos de 30 segundos, então ela aparece sem carregamento |
| Trata erros | quais? | Dado que a rede caiu, quando envio, então leio "Não foi possível salvar. Tente de novo", e o que digitei continua na tela |
| O usuário não acessa o que não deve | vago e perigoso | Dado o pedido de outra conta, quando abro o endereço dele, então vejo "Pedido não encontrado" |
| Refatora o cálculo | não diz o que prova | Dado o cálculo em `src/utils/`, quando rodo os testes que já existiam, então todos passam sem mudar o que afirmam |

## Cubra sempre

1. O caminho principal.
2. O vazio: ainda não há nada.
3. A falha: rede, dado inválido.
4. O limite da regra: o valor exato, um a menos, um a mais.
5. Quem não pode, se há dado de mais de uma pessoa.

Passou de 7 critérios? A spec está grande: divida.
