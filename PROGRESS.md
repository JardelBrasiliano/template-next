# PROGRESS

- Fase: template recém-criado
- Spec em andamento: nenhuma
- Próximo passo: rodar /briefing
- Bloqueio: nenhum

## Últimas entregas

- 2026-12-25: versão 1.0.2, para tornar o repositório público (branch `fix/licenca-e-readme`). `LICENSE` com
  titular, `README.md` com o nome do template e `/configurar` ajustado aos dois.
- 2026-12-25: versão 1.0.1 (branch `fix/atualizador-sementes`). O `pnpm template:atualizar` troca a semente
  que o projeto nunca alterou e acusa duas páginas para a mesma rota.
- 2026-12-24: plano e spec técnica temporários (branch `refactor/spec-e-plano-temporarios`). Concluir apaga
  o `plano.md`, e a spec só técnica sai inteira. `pnpm template:atualizar` limpa os planos já concluídos.
- 2026-12-24: estrutura do template (branch `refactor/estrutura-template`). Template sem ADR, com o
  porquê em `doc/template/CHANGELOG.md`; spec concluída em `doc/specs/concluidas/`;
  `pnpm template:atualizar` com manifesto e merge de 3 vias; hook `pre-push` contra push para o template.
- 2026-12-24: preparo para lançamento (branch `feat/preparo-para-lancamento`). CSP com nonce, headers,
  robots, sitemap, Open Graph, páginas legais, security.txt, Dependabot e `doc/tecnico/lancamento.md`
  com WAF e rate limit. O porquê está em `doc/template/CHANGELOG.md`.

## Suposições

Decisões tomadas sem perguntar, para o dono conferir. Uma linha cada, com a data.

- 2026-12-24: o proxy roda também no prefetch, para rota protegida não chegar sem o redirecionamento.
- 2026-12-24: HSTS com `includeSubDomains`, sem `preload`.
- 2026-12-24: textos legais com base na LGPD, no Marco Civil e no CDC; precisam de revisão jurídica.
- 2026-12-24: `.projeto.json` já diz `versao: 1.0.0`, o número da primeira tag; o lançamento cria a tag.
- 2026-12-24: no manifesto, `proxy.ts`, `env*.ts`, `seo.ts`, `security-headers.ts` e `@supabase/` são `template`.
