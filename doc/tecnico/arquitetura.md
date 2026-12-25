# Arquitetura

Critérios para decidir onde uma lógica mora. O inventário do que existe está no código.

## Camadas

```
app/            rota, layout, prefetch
  └─ features/  telas
       ├─ components/       componente com lógica, de 2+ telas
       ├─ @design-system/   UI pura
       └─ services/         única porta para o dado
            └─ fonte        API, banco ou memória
```

Cada camada importa só das que estão abaixo. O ESLint confere as fronteiras.

## Onde colocar uma lógica

| Se a lógica... | Vai para |
| --- | --- |
| busca ou grava dado | `services/<dominio>/` |
| filtra, ordena, soma ou pagina | o service, nunca a tela |
| valida o que a pessoa digitou | `schema.ts` ao lado da tela |
| só formata para exibir | `utils/` |
| decide navegação ou junta 2+ domínios | a própria feature, ou `components/` se 2+ telas usam |
| depende de segredo | Route Handler ou Server Action, com `env.server.ts` |
| decide quem pode ler ou gravar | policy no banco <!-- linha:supabase --> |
| escreve em 2+ tabelas | função SQL, numa transação só <!-- linha:supabase --> |

Duas regras resumem a tabela:

1. Dado não sai da origem em volume maior do que a tela usa.
2. Um número tem um cálculo só. Um segundo cálculo "só para esta tela" diverge na primeira correção, e
   ninguém percebe.

## Leitura

```
page.tsx (servidor): queryClient.query(definição) e HydrationBoundary
  └─ Suspense > tela (cliente): useSuspenseQuery(mesma definição)
       └─ service → fonte → v.parse
```

A primeira pintura já traz o dado. Se o prefetch falha, a tela busca no navegador, e a falha cai no
`error.tsx`.

## Escrita

```
formulário → useMutation → service → fonte
                  └─ onSuccess: rotina de invalidação do domínio
```

Falha de envio não limpa o que a pessoa digitou.

## Invariantes

- Tela não sabe de onde vem o dado: fala com `@/services/<dominio>`.
- Toda resposta de service passa por `v.parse`.
- Segredo nunca chega ao navegador (`env.ts` é público, `env.server.ts` é do servidor).
- Esconder um botão é conveniência, não segurança. Quem autoriza é o servidor ou o banco.
- Mutation que altera valor derivado invalida todos os domínios que o leem.
<!-- modulo:supabase -->
- O `updateSession` de `@supabase/session.ts`, chamado pelo `proxy.ts`, renova a sessão e
  redireciona. Ele não autoriza: quem autoriza é a RLS.
- Função SQL é `security invoker`. Cada `security definer` é registrada abaixo, com o motivo.

### Funções `security definer`

| Função | Por que precisa |
| --- | --- |
| `create_profile_for_new_user` | gatilho do cadastro: quem se cadastra ainda não pode gravar em `profiles` |
<!-- /modulo:supabase -->

## Exceções nomeadas

Exceção que ninguém consegue listar já virou regra. Cada uma entra aqui, com a regra que dobra e o
motivo.

| Exceção | Regra que dobra | Motivo |
| --- | --- | --- |
| nenhuma | | |
