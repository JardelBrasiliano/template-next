# 0003. Prepara o lançamento com checklist e WAF

- Status: Aceita
- Data: 2026-12-24

## Contexto

O que o primeiro deploy de produção pede fora do código (domínio, HTTPS, Search Console, WAF,
marcadores) não estava escrito em lugar nenhum, e cada projeto dependia da memória de quem publicava.
O template passou a ter robots, sitemap, Open Graph e páginas legais, com regras que a doc ainda não
dizia: onde vai o canonical e como uma rota pública entra no sitemap. A hospedagem pode ser só a
Vercel, a Cloudflare na frente da Vercel ou os Workers da Cloudflare.

## Decisão

- `doc/tecnico/lancamento.md` é o checklist do primeiro deploy de produção, com uma trilha por
  hospedagem. O `deploy.md` aponta para ele.
- A regra de WAF por caminho bloqueia o que o app nunca serve: as extensões e os prefixos de
  `scripts/waf.mjs`, sempre fora de `/_next/` e de `/.well-known/`. A lista vive só nesse arquivo; o
  `pnpm waf:expressao` imprime a expressão, e `tests/rotas-waf.test.ts` falha se uma rota de
  `src/app` ou um arquivo de `public/` cair nela.
- O rate limiting conta por IP, 100 pedidos em 10 segundos, fora `/_next/` e os robôs verificados.
- Toda página pública declara `alternates.canonical`. O layout raiz não tem canonical.
- Página pública mora no grupo `(publico)` e entra em `PUBLIC_ROUTES`. Página logada mora em `(app)`,
  com o prefixo em `APP_ROUTE_PREFIXES`.

## Consequências

- O lançamento vira uma lista para marcar, e o build falha se a produção indexável não tiver endereço
  com `https`.
- Nenhuma rota pode terminar em `.json`, `.yml` e as outras extensões da lista. Precisou? Tire a
  extensão da lista, gere a expressão e troque no painel.
- No plano grátis da Cloudflare a regra usa 1 das 5 regras personalizadas, e o rate limiting usa a
  única regra disponível, com bloqueio de 10 segundos. Na Vercel Hobby, as duas usam 2 das 3 regras.

## Alternativas descartadas

- **Só o checklist, sem teste:** uma rota nova com `.json` passaria a ser bloqueada em produção sem
  ninguém saber.
- **Script que cria as regras pela API da Cloudflare:** pede token com permissão na zona e código para
  manter, para uma tarefa feita uma vez por projeto.
- **Regex na regra:** o operador `matches` só existe nos planos Business e Enterprise.
- **Trava que barra o PR da `dev` para a `main` com marcador pendente:** o template ainda tem
  marcadores de propósito; a trava bloquearia o próprio template.
