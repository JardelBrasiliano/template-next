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

O app não tem login ou venda? Tire o passo daqui e de `events.ts`. O `pnpm funil` lê esta tabela.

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

## Ler o funil

`pnpm funil` mostra os últimos 28 dias contra os 28 anteriores: a maior queda, o que piorou e os canais.
Com o app no ar, o `/briefing` roda sozinho. Para ligar, uma vez:

1. Em [console.cloud.google.com](https://console.cloud.google.com), crie um projeto e ative a **Google
   Analytics Data API**. A leitura é gratuita, com cota diária.
2. Em IAM e administrador > Contas de serviço, crie uma conta, sem papel nenhum, e baixe uma chave JSON.
   Guarde fora do projeto, como `~/.chaves/<app>-funil.json`, e rode `chmod 600` nela.
3. No GA4, em Administrador > Gerenciamento de acesso à propriedade, dê o papel de **Leitor** ao e-mail
   da conta de serviço.
4. Em `.env.development.local`, preencha `GA_PROPERTY_ID` (o número, em Detalhes da propriedade) e
   `GOOGLE_APPLICATION_CREDENTIALS` (o caminho da chave). As duas ficam só no seu computador.

A chave vazou? Apague em Contas de serviço > Chaves e crie outra. Ela só lê relatórios.

## O que os números não dizem

- Cada passo conta pessoas no período, sem exigir a ordem. Quem criou conta há dois meses e voltou aparece
  em "Usou o principal", e a taxa pode passar de 100%.

- Quem recusa os cookies ou usa bloqueador não aparece. Compare um passo com o outro e um período com o
  anterior; não leia como total de pessoas.
- `purchase` perde quem fecha a página antes de voltar. O faturamento certo é o do serviço de pagamento.
