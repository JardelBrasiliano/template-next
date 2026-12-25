# TanStack Query

## Chave e definição

- Chave vem da factory em `<dom>.keys.ts`, hierárquica (`all`, `lists()`, `list(filtro)`,
  `detail(id)`), para invalidar no nível certo. Nunca escrita à mão na tela.
- A definição (`queryOptions`) fica em `<dom>.queries.ts` e é a mesma no prefetch e na tela. Chave
  repetida à mão nos dois lados é a origem mais comum de cache que não invalida.
- `queryFn` é função de seta que chama o service: passada direto, ela recebe o contexto da query como
  primeiro argumento.

## Primeira carga

```tsx
export default async function Page(): Promise<ReactNode> {
  const queryClient = getQueryClient()
  await queryClient.query(exemploQueries.list()).catch(() => undefined)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<Loading />}>
        <Inicio />
      </Suspense>
    </HydrationBoundary>
  )
}
```

- `queryClient.query()` substitui `prefetchQuery` e `fetchQuery`, depreciados. Ele lança, daí o `catch`:
  sem ele, a falha do prefetch derruba a página em vez de a tela tentar de novo.
- Duas ou mais buscas independentes vão num `Promise.all`.
- O `QueryClient` sai sempre de `getQueryClient()`. Em variável de módulo no servidor, o cache de uma
  pessoa apareceria para outra.

## Qual hook

| Situação | Use | Por quê |
| --- | --- | --- |
| Lista ou detalhe | `useSuspenseQuery` | `data` nunca é `undefined`; a falha vai para o `error.tsx` |
| 2+ buscas no mesmo componente | `useSuspenseQueries` | em sequência, uma espera a outra |
| Busca, filtro, paginação | `useQuery` com `placeholderData` | a chave muda a cada tecla |
| Busca condicional | dividir o componente | `useSuspenseQuery` não tem `enabled` |

`useQuery` com `data = []` transforma falha de rede em "lista vazia". Por isso o padrão é suspense.

Formulário de edição: monte-o só depois que o dado chegou. O React Hook Form lê `defaultValues` uma vez.

## Invalidação

Cada domínio exporta a própria rotina em `<dom>.mutations.ts`, e a tela só a chama:

```ts
export function invalidateAfterOrderWrite(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: ordersKeys.all })
  void queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
}
```

A régua: derrube o que a escrita tornou falso, e só isso. Ao apagar o item que está aberto, invalide
as listas, não o detalhe: a busca do detalhe voltaria vazia e levaria a um 404 antes da navegação.

Sem internet, a mutation falha na hora: `networkMode: 'always'` já é o padrão em `getQueryClient()`, não
repita na tela. A busca segue pausada até a rede voltar. A tela decide algo só depois de conferir no
servidor, como oferecer "Remover"? Ponha `networkMode: 'always'` também nessa query.

Quando a mutation devolve exatamente o que a query guarda (sessão depois do login), grave com
`setQueryData` em vez de invalidar.

## `staleTime`

Sempre de `STALE_TIME` (`src/constants/cache.ts`), por natureza do dado. Com `0`, o dado hidratado
nasce vencido e é buscado de novo.

Atualização otimista só em operação reversível. Nunca em total ou saldo.
<!-- modulo:supabase -->

## Com o Supabase

A definição aceita o cliente e o repassa: `list: (db?: DbClient) => queryOptions(...)`. A página passa
o do servidor. O `db` **não entra na chave**: ele não identifica o dado, e com ele na chave o cache do
servidor não casa com o do navegador. A regra `@tanstack/query/exhaustive-deps` vai reclamar; desligue
naquela linha, com o motivo no comentário.
<!-- /modulo:supabase -->
