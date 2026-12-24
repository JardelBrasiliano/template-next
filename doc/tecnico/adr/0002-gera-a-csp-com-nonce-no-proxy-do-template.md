# 0002. Gera a CSP com nonce no proxy do template

- Status: Aceita
- Data: 2026-12-24

## Contexto

O template saía sem Content-Security-Policy e sem os headers de segurança. Um script injetado por XSS
rodava com o mesmo poder do código do app. O `proxy.ts` era arquivo do módulo de banco: sem ele, o
projeto ficava sem proxy, e uma CSP posta ali sumiria junto.

## Decisão

O `proxy.ts` é do template e roda em toda rota que não é arquivo estático, prefetch incluído: sem ele,
uma rota protegida chegaria pré-carregada sem o redirecionamento. A cada requisição ele gera um nonce e
manda a CSP montada por `src/utils/security-headers.ts`:

- `script-src` com o nonce e `'strict-dynamic'`. Em desenvolvimento, `'unsafe-eval'`, que o React usa
  para mostrar erros;
- `style-src` com `'unsafe-inline'`, porque o `next/image` escreve `style` no elemento;
- `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'` e `form-action 'self'`.

O código do módulo de banco fica no `proxy.ts` entre marcadores do módulo e sai com ele. A origem do
banco entra no `connect-src` pela mesma função.

Os headers que não mudam por requisição ficam em `next.config.ts`: HSTS sem `preload`,
`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e `X-Frame-Options`. O header
`X-Powered-By` sai.

O layout raiz chama `connection()`: toda página é renderizada na requisição, e o Next aplica o nonce nos
scripts dele.

## Consequências

- Script injetado sem o nonce não roda. Script de terceiros (analytics, chat, mapa) entra com o
  `nonce` do header `x-nonce` e com a origem dele na CSP.
- Nenhuma página é estática nem ISR. Cada acesso executa uma função: o tempo de resposta e o custo do
  host sobem. Num app com login, quase toda página já era dinâmica.
- HSTS sem `preload` pode ser desfeito. O primeiro acesso por `http` não é protegido; o `preload` é
  item opcional de `doc/tecnico/lancamento.md`.
- Em hospedagem nos Workers da Cloudflare (OpenNext), o `proxy.ts` com runtime Node é experimental
  desde a 1.20.3. A CSP precisa ser conferida na prévia antes de publicar.

## Alternativas descartadas

- **CSP fixa no `next.config.ts`:** mantém as páginas estáticas, mas exige `'unsafe-inline'` em
  `script-src`, e aí a CSP não barra XSS.
- **CSP só em report-only:** registra e não bloqueia. Sem um destino para os relatórios, ninguém lê.
- **Nonce também em `style-src`:** quebra o `next/image` e qualquer atributo `style`.
- **Duas versões do `proxy.ts`, uma por módulo:** a CSP ficaria duplicada e as duas cópias se
  afastariam com o tempo.
- **HSTS com `preload`:** a inclusão na lista dos navegadores leva meses para ser desfeita, e um
  subdomínio sem HTTPS fica fora do ar.
