# Estrutura de pastas

```
src/
├── app/                      rota, layout, prefetch. Nada mais
│   ├── (<grupo>)/<rota>/     page.tsx, loading.tsx, error.tsx, not-found.tsx
│   └── api/<tema>/           route.ts, fino, chamando o service
├── features/<dominio>/
│   ├── _components/<Nome>/   componente de 2+ telas do domínio
│   └── <Tela>/
│       ├── index.tsx  styles.ts  schema.ts  types.ts  utils.ts  index.test.tsx
│       ├── Loading.tsx  Empty.tsx  Error.tsx
│       └── _components/<Nome>/
├── components/<Nome>/        com lógica, de telas de domínios diferentes
├── services/<dominio>/       <dominio>.{types,api,mutations,keys,queries,errors,source}.ts, index.ts
├── @analytics/               medição do módulo `analytics`; desligado, só o encaixe vazio
├── @design-system/           tokens/, atoms/, molecules/, organisms/, templates/
├── @supabase/                client.ts, server.ts, session.ts, database.types.ts <!-- linha:supabase -->
├── providers/<Nome>/
├── hooks/  utils/  constants/
├── env.ts  env.server.ts     variáveis públicas e do servidor
├── proxy.ts                  CSP com nonce e os passos do módulo, como a sessão
└── styled-system/            gerado pelo Panda, fora do git
```

Pasta nova fora deste desenho é decisão de arquitetura: o hook e o CI bloqueiam. Proponha com `/adr`,
que atualiza este arquivo e a lista em `.claude/travas/travas.json`.

## Onde criar

| Vou criar | Vai em |
| --- | --- |
| Rota | `app/<rota>/page.tsx`, que só importa a feature e faz o prefetch |
| Tela | `features/<dominio>/<Tela>/` |
| Pedaço de uma tela só | `features/<dominio>/<Tela>/_components/<Nome>/` |
| Componente de 2+ telas do domínio | `features/<dominio>/_components/<Nome>/` |
| UI pura de 2+ domínios | `@design-system/<nível>/<Nome>/` |
| Componente com lógica de 2+ domínios | `components/<Nome>/` |
| Leitura, escrita | `services/<dominio>/<dominio>.api.ts`, `.mutations.ts` |
| Schema de formulário | `schema.ts` ao lado da tela |
| Função pura de uma tela | `utils.ts` ao lado da tela |
| Função pura de 2+ lugares | `src/utils/`, com teste |
| Código com segredo | `<nome>.server.ts`, com `import 'server-only'` |
| Mudança no banco | `supabase/migrations/`, por `/nova-migration` <!-- linha:supabase --> |

## Regras

- Rota e pasta de tela em português; o resto do código em inglês.
- Domínio em português em `features/` e em inglês em `services/` (`features/pedidos` usa
  `services/orders`). Tela que só compõe dados de outros domínios não ganha service próprio.
- Pasta auxiliar leva `_` e plural: `_components/`, `_hooks/`.
- Componente é sempre pasta com `index.tsx`, nunca `.tsx` solto.
- Feature não importa `_components/` de outra. Precisou em dois lugares, o componente sobe.
- Arquivo interno de um domínio importa do irmão, nunca do próprio `index.ts`, para não fechar ciclo.

## Arquivos do Next

| Arquivo | Onde |
| --- | --- |
| `page.tsx` | toda rota, com `metadata` do título. A pública declara `alternates.canonical` |
| `(publico)/`, `(app)/` | página pública, que entra em `PUBLIC_ROUTES`, e área logada, com `noindex` e o prefixo em `APP_ROUTE_PREFIXES` (`constants/site.ts`) |
| `robots.ts`, `sitemap.ts`, `manifest.ts`, `icon`, `opengraph-image` | raiz de `app/`, chamando `utils/seo.ts`. Nada com extensão de `scripts/waf.mjs` |
| `error.tsx` | raiz e um por grupo, usando `components/ErrorScreen` |
| `not-found.tsx` | raiz, e no segmento de uma entidade (`[id]`) com volta para a lista |
