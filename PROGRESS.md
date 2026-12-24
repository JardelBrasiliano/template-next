# PROGRESS

- Fase: template recém-criado
- Spec em andamento: nenhuma
- Próximo passo: rodar /briefing
- Bloqueio: nenhum

## Últimas entregas

- 2026-12-24: preparo para lançamento (branch `feat/preparo-para-lancamento`). CSP com nonce, headers,
  robots, sitemap, Open Graph, páginas legais, security.txt, Dependabot e `doc/tecnico/lancamento.md`
  com WAF e rate limit. O porquê está em `doc/template/CHANGELOG.md`.

## Suposições

Decisões tomadas sem perguntar, para o dono conferir. Uma linha cada, com a data.

- 2026-12-24: o proxy roda também no prefetch, para rota protegida não chegar sem o redirecionamento.
- 2026-12-24: HSTS com `includeSubDomains`, sem `preload`.
- 2026-12-24: textos legais com base na LGPD, no Marco Civil e no CDC; precisam de revisão jurídica.
