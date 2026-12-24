# Changelog do template

As mudanças do template por versão, no formato [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e com versão em [SemVer](https://semver.org/lang/pt-BR/). Major quebra o que o projeto já tem. Minor
acrescenta. Patch corrige.

O template não tem ADR: as decisões dele ficam aqui, na seção **Decisões** de cada versão, com o
porquê e as alternativas descartadas. O projeto criado a partir do template recebe este arquivo e
não o edita. As decisões do projeto ficam em `doc/tecnico/adr/`.

Lançar uma versão: troque `Não lançado` pelo número e pela data, abra uma seção `Não lançado` vazia
em cima e crie a tag `vX.Y.Z` no commit que entra na `main`.

## [Não lançado]

### Adicionado

- Este changelog, como o registro das decisões do template.
- Modo template nas travas: enquanto o nome em `.projeto.json` é um marcador, mudança em
  `doc/tecnico/` e dependência nova pedem entrada aqui, em vez de ADR.
- CSP com nonce no `proxy.ts` e os headers de segurança em `next.config.ts`.
- Robots, sitemap, Open Graph, páginas legais e `security.txt`.
- `doc/tecnico/lancamento.md`, o checklist do primeiro deploy de produção, com WAF e rate limit.
- `scripts/design.mjs`, que importa o design e fotografa o app para o `revisor` comparar.

### Mudado

- Spec concluída vai para `doc/specs/concluidas/NNN-nome/`, e reabrir a traz de volta. Quem move é
  o `marcar-status.mjs`. A numeração e a trava de spec congelada olham as duas pastas.

### Removido

- As ADRs 0001, 0002 e 0003. Eram decisões do template e passam para a seção abaixo. O projeto novo
  nasce só com `doc/tecnico/adr/0000-modelo.md`.

### Decisões

#### O template registra decisões aqui, não em ADR

- **Contexto:** o projeto novo herdava as ADRs do template e começava a numeração em 0004, com
  decisões que ele não tomou.
- **Decisão:** a ADR é do projeto. O template registra o porquê neste arquivo, por versão. A trava
  reconhece o template pelo nome em `.projeto.json`, que só deixa de ser marcador no `/configurar`.
- **Descartado:** manter as ADRs e apagá-las no `/configurar`, porque o template continuaria sem
  histórico de versões. Apagar sem registro, porque o porquê das regras se perderia.

#### Confere a tela pronta com o design no navegador (era a ADR 0001)

- **Contexto:** no primeiro projeto feito com o template, o design do briefing não foi guardado, e o
  app saiu com outro visual.
- **Decisão:** o design fica em `doc/produto/design/`, uma imagem por tela, ligada às specs.
  `scripts/design.mjs` importa o design e fotografa o app. O `revisor` compara as duas imagens, e o
  dono aprova a primeira tela. `@playwright/test` entra na base como dependência de desenvolvimento.
  O script usa o Chrome da máquina e recorre ao Chromium do Playwright quando ele não existe.
- **Consequência:** o módulo `e2e` traz só a configuração, o teste de fumaça e o workflow. Imagens
  entram no git. HTML exportado não entra.
- **Descartado:** só guardar as imagens, porque o desvio aparecia só no fim. Chrome pela linha de
  comando, porque não entra em tela com login. Copiar o HTML da ferramenta, porque traz estilo fora
  dos tokens.

#### Gera a CSP com nonce no proxy (era a ADR 0002)

- **Contexto:** o template saía sem CSP e sem headers de segurança. O `proxy.ts` era do módulo de
  banco, e uma CSP posta nele sumiria junto com o módulo.
- **Decisão:** o `proxy.ts` é do template e roda em toda rota que não é arquivo estático, prefetch
  incluído. A cada requisição ele gera um nonce e manda a CSP de `src/utils/security-headers.ts`:
  `script-src` com nonce e `'strict-dynamic'` (mais `'unsafe-eval'` em desenvolvimento), `style-src`
  com `'unsafe-inline'` por causa do `next/image`, `frame-ancestors 'none'`, `object-src 'none'`,
  `base-uri 'self'` e `form-action 'self'`. O código do banco fica entre marcadores do módulo. Os
  headers fixos ficam em `next.config.ts`: HSTS sem `preload`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy` e `X-Frame-Options`. O layout raiz chama `connection()`.
- **Consequência:** script sem o nonce não roda. Script de terceiros entra com o nonce do header
  `x-nonce`. Nenhuma página é estática nem ISR, e o custo do host sobe. Nos Workers da Cloudflare, o
  `proxy.ts` com runtime Node é experimental e a CSP precisa ser conferida na prévia.
- **Descartado:** CSP fixa no `next.config.ts`, porque exige `'unsafe-inline'` em `script-src`.
  Report-only, porque registra e não bloqueia. Nonce em `style-src`, porque quebra o `next/image`.
  Um `proxy.ts` por módulo, porque a CSP ficaria duplicada. HSTS com `preload`, porque leva meses
  para ser desfeito.

#### Prepara o lançamento com checklist e WAF (era a ADR 0003)

- **Contexto:** o primeiro deploy de produção dependia da memória de quem publicava. A doc não dizia
  onde vai o canonical nem como uma rota pública entra no sitemap.
- **Decisão:** `doc/tecnico/lancamento.md` é o checklist, com uma trilha por hospedagem. A regra de
  WAF bloqueia as extensões e os prefixos de `scripts/waf.mjs`, sempre fora de `/_next/` e de
  `/.well-known/`, e `tests/rotas-waf.test.ts` falha se uma rota cair nela. O rate limit conta 100
  pedidos em 10 segundos por IP. Toda página pública declara `alternates.canonical`. Página pública
  mora em `(publico)` e entra em `PUBLIC_ROUTES`; página logada mora em `(app)`.
- **Consequência:** o build falha se a produção indexável não tiver endereço com `https`. Nenhuma
  rota termina numa extensão da lista. No plano grátis da Cloudflare, as regras usam 1 das 5
  personalizadas e a única de rate limit.
- **Descartado:** só o checklist, porque uma rota com `.json` seria bloqueada sem ninguém saber.
  Criar as regras pela API da Cloudflare, porque pede token com permissão na zona. Regex na regra,
  porque o `matches` só existe nos planos pagos. Trava contra marcador pendente no PR para a `main`,
  porque bloquearia o próprio template.
