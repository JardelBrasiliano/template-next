# Analytics

O app mede poucos passos no Google Analytics 4 para responder uma pergunta: **onde as pessoas param?** O
código está em `src/@analytics/`.

## Funil

| Passo | Evento | Quando dispara |
| --- | --- | --- |
| Visitou | `page_view` | sozinho, a cada página |
| Criou conta | `sign_up` | o servidor confirmou o cadastro |
| Usou o principal | `core_action` | concluiu a ação principal de `doc/produto/produto.md` |
| Viu a oferta | `view_offer` | o preço apareceu na tela |
| Pagou | `purchase` | página de retorno, com o pagamento confirmado pelo servidor |

O app não tem login ou venda? Tire o passo daqui e de `events.ts`.

```ts
import { trackEvent } from '@/@analytics'

const signUp = useMutation({ ..., onSuccess: () => trackEvent('sign_up') })
```

## Regras

- Evento novo só com uma decisão que depende dele. Entra em `events.ts`, com os parâmetros tipados.
- Dispare na confirmação, não no clique. No teste da tela, confira que a falha não dispara.
- Nunca vai para o Google: nome, e-mail, telefone, id de pessoa, texto digitado.
- Rota com dado privado usa `[id]`, que sai do endereço. `[slug]` fica: é só para conteúdo público.
- Nada carrega antes do aceite. Outro script de terceiros segue a mesma regra, por `useConsent`.

## Ligar em produção

1. Em [analytics.google.com](https://analytics.google.com), crie a conta e a propriedade, com fuso do
   Brasil e moeda BRL.
2. Crie um fluxo de dados **Web** com o domínio, e **desligue a "Medição otimizada"**. Ela contaria cada
   página de novo, com o endereço completo.
3. Em Coleta de dados, deixe os **indicadores do Google** desligados. Em Retenção de dados, 14 meses.
4. Copie o ID da métrica (`G-...`) para `NEXT_PUBLIC_GA_MEASUREMENT_ID`, só em Production, e publique.
5. Troque o marcador de cookies da política de privacidade (`features/legal/Privacidade`), com revisão de
   quem responde pelo jurídico. Sugestão:

   > Com o seu aceite, usamos o Google Analytics para saber quais páginas funcionam. Ele grava os cookies
   > `_ga` e `_ga_<código>`, que duram até 2 anos. Não enviamos nome, e-mail nem o que você digita. Para
   > mudar de ideia, use "Preferências de cookies" no rodapé.

   Cite também o Google entre os fornecedores, com a transferência para fora do Brasil.
6. Abra o site, aceite os cookies e veja a visita em Relatórios > Tempo real. O banner não apareceu? O ID
   está vazio ou fora do formato.

## O que os números não dizem

- Quem recusa os cookies ou usa bloqueador não aparece. Compare um passo com o outro e um período com o
  anterior; não leia como total de pessoas.
- `purchase` perde quem fecha a página antes de voltar. O faturamento certo é o do serviço de pagamento.
