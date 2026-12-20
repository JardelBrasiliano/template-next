# Camada de serviços

Fronteira entre as telas e a origem do dado. Trocar a origem muda só esta pasta. O exemplo vivo é
`src/services/exemplo/`.

## Arquivos de um domínio

| Arquivo | Responsabilidade |
| --- | --- |
| `<dom>.types.ts` | schema Valibot e tipo de domínio |
| `<dom>.source.ts` | fonte em memória, enquanto não há API. Sai quando a fonte real entra |
| `<dom>.api.ts` | leitura |
| `<dom>.mutations.ts` | escrita e rotina de invalidação |
| `<dom>.keys.ts` | chaves de cache |
| `<dom>.queries.ts` | definições de query, usadas no servidor e na tela |
| `<dom>.errors.ts` | erro de domínio com nome, quando o primeiro aparecer |
| `<dom>.<tema>.server.ts` | código com segredo. Fica fora do `index.ts` |
| `index.ts` | superfície pública, sem a fonte |

Crie só os arquivos que o domínio usa.

## Contrato

- O tipo de domínio é inferido do schema (`v.InferOutput`), nunca escrito à mão.
- Toda resposta passa por `v.parse`: dado fora do formato lança aqui, antes de chegar à tela.
- O formato da fonte (`snake_case`) não vaza: o service traduz para `camelCase`.
- Data trafega como `string` ISO, porque `Date` não sobrevive à hidratação.
- Service devolve Promise pura. Não conhece React nem TanStack Query, salvo `.keys` e `.queries`.
- Nome de função carrega o domínio: `createOrder`, não `create`.

## Fonte em memória

- Ordena, filtra e calcula no service, não na tela.
- Devolve cópia (`structuredClone`), como uma resposta de rede.
- Oferece uma função de reset para o `beforeEach` dos testes.
- Só o próprio domínio e os testes a importam.

## Erro

O service traduz o erro que conhece para uma classe com nome (`InvalidCredentialsError`), e a tela
decide o texto. Erro desconhecido sobe intacto, nunca engolido: traduzir por palpite faz uma queda de
rede parecer senha errada.

## Escrita

- A resposta da escrita já traz o dado novo. Evite reler depois de gravar: se a leitura falhar, a tela
  diz "não salvou" para o que foi salvo, e a pessoa grava duas vezes.
- Valide a entrada com schema também no servidor quando houver Route Handler ou Server Action.
<!-- modulo:supabase -->

## Com o Supabase

- A função aceita o cliente por último, com o do navegador como padrão:
  `getOrders(filters, db: DbClient = createClient())`.
- **No servidor, sempre passe o cliente de `@/@supabase/server`.** Omitir cai no cliente do navegador,
  que não vê o cookie de sessão: a busca volta vazia, sem erro.
- Liste as colunas no `select`. `select('*')` traz coluna nova sem ninguém decidir.
- Filtro, ordem e paginação vão na consulta, nunca em array depois.
- Soma ou total de um filtro inteiro é função SQL: somar o array recebido soma só a página.
- `update` e `delete` que afetam zero linhas não dão erro. Use `.select()` e trate o vazio.
<!-- /modulo:supabase -->
