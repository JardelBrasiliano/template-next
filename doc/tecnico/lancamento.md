# Lançamento

Checklist do primeiro deploy de produção. Faça uma vez por projeto, na ordem, e marque cada item. O
deploy do dia a dia está em `deploy.md`. O porquê das regras de CSP e de WAF está em
`doc/template/CHANGELOG.md`, nas decisões.

## 1. Antes do primeiro deploy

- [ ] Nenhum marcador sobrando. Este comando não pode mostrar nada:
      `grep -rnE '\[[A-Z][A-Z_ ,.]{2,}' src public --exclude='*.test.*' | grep -v '\[MARCADOR\]'`
- [ ] `src/constants/site.ts`: nome, descrição de até 160 caracteres e perfis oficiais.
- [ ] Páginas legais (`features/legal/`) preenchidas e revisadas por quem responde pela parte jurídica.
- [ ] `public/.well-known/security.txt`: e-mail, domínio e `Expires` com no máximo 1 ano. Anote a data
      para renovar.
- [ ] Logo do produto: troque `src/app/icon.tsx` por `icon.png` e `apple-icon.png`, e
      `opengraph-image.tsx` por `opengraph-image.png` (1200 x 630). Ponha os ícones de 192 e 512 px
      no `manifest.ts`.
- [ ] Analytics? O módulo `analytics`, ligado pelo `/configurar`, traz GA4, banner de cookies e CSP. Chat
      ou outro script de terceiros? A origem dele vai na CSP
      (`src/utils/security-headers.ts`), o `nonce` vem do header `x-nonce`, e cookie não essencial
      pede banner de consentimento e uma linha na política de privacidade.
- [ ] Rota pública nova está em `PUBLIC_ROUTES`, com `alternates.canonical`. Rota logada está em
      `APP_ROUTE_PREFIXES`.

## 2. Variáveis de ambiente

| Variável | Produção | Prévia |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://dominio.com.br`, sem barra no fim | vazia ou o endereço da prévia |
| `NEXT_PUBLIC_SITE_INDEXABLE` | `true` | vazia |

Com `true` e sem endereço `https`, o build falha de propósito.

## 3. Domínio e HTTPS

Escolha a trilha da hospedagem.

**Só Vercel**

- [ ] Settings > Domains: adicione o domínio com e sem `www`, e redirecione um para o outro (308).
- [ ] O certificado é emitido sozinho. Confira o cadeado e que `http://` redireciona para `https://`.

**Cloudflare na frente da Vercel**

- [ ] A Vercel desaconselha proxy na frente dela: o firewall e o cache dela passam a ver só a
      Cloudflare. Use só se precisar do WAF da Cloudflare.
- [ ] SSL/TLS: modo **Full (strict)**. Com Flexible, o site entra em loop de redirecionamento.
- [ ] Edge Certificates: Always Use HTTPS ligado e TLS mínimo 1.2. HSTS **desligado** no painel: o
      header já sai do `next.config.ts`, e duplicado confunde o navegador.
- [ ] Em Vercel > Settings > Domains, o domínio fica sem aviso de certificado.

**Workers da Cloudflare (OpenNext)**

- [ ] O `proxy.ts` com runtime Node é experimental no `@opennextjs/cloudflare` desde a 1.20.3. Na
      prévia, confira que a resposta traz `Content-Security-Policy` com `nonce-` e que o console não
      mostra bloqueio de script.
- [ ] SSL/TLS, Always Use HTTPS, TLS 1.2 e HSTS como na trilha acima.
- [ ] As variáveis da seção 2 entram no build e no Worker (`wrangler.jsonc` ou painel).

## 4. WAF e rate limiting

Não existe no código: é configuração do painel. Rode `pnpm waf:expressao` e cole o resultado.

**Cloudflare** (Security > WAF)

- [ ] Custom rules > Create rule > Edit expression: cole a primeira expressão. Ação: **Block**. O plano
      grátis não tem regex, e a expressão usa só `ends_with`, `starts_with` e `lower`. O editor
      recusou `lower`? Tire-o da expressão.
- [ ] Rate limiting rules: cole a segunda expressão. Característica: IP. 100 pedidos em 10 segundos.
      Ação: Block, por 10 segundos (o único valor do plano grátis). O cache também conta, por isso
      `/_next/` fica fora.
- [ ] Depois de 1 dia, em Security > Events, confira o que foi bloqueado. Visitante real bloqueado?
      Suba o limite. Muita gente chega pelo mesmo IP da operadora (CGNAT).

**Vercel** (Firewall > Rules; o Hobby tem 3 regras, contando a de rate limit)

- [ ] Regra **Deny** com as mesmas condições: caminho termina em cada extensão de `scripts/waf.mjs`,
      ou começa com `/.` ou `/wp-`, e não começa com `/.well-known/` nem `/_next/`.
- [ ] Regra de rate limit por IP, 100 pedidos em 10 segundos, fora `/_next/`.

Mudou a lista em `scripts/waf.mjs`? Gere a expressão de novo e troque no painel. O teste
`tests/rotas-waf.test.ts` avisa quando uma rota do app cai na regra.

## 5. Buscadores

- [ ] [Google Search Console](https://search.google.com/search-console): propriedade do tipo
      **Domínio**, verificada por registro TXT no DNS. Ela cobre `www`, sem `www`, `http` e `https`.
- [ ] Sitemaps: envie `https://dominio.com.br/sitemap.xml`.
- [ ] Inspeção de URL na página inicial: "A URL está no Google" ou "Solicitar indexação".
- [ ] [Bing Webmaster Tools](https://www.bing.com/webmasters): importe do Search Console. Cobre também
      o DuckDuckGo e o Yahoo.
- [ ] `https://dominio.com.br/robots.txt` libera o site e aponta o sitemap. A prévia bloqueia tudo.

## 6. Conferência no ar

- [ ] [securityheaders.com](https://securityheaders.com) e
      [MDN Observatory](https://developer.mozilla.org/observatory): nota A ou melhor.
- [ ] DevTools > Console na página inicial e numa logada: nenhum erro de CSP.
- [ ] [Rich Results Test](https://search.google.com/test/rich-results): `WebSite` e `Organization`
      sem erro.
- [ ] Cole o link no WhatsApp ou no LinkedIn: o card mostra título, descrição e imagem.
- [ ] Rodapé com política de privacidade e termos em toda página pública.
- [ ] Lighthouse no celular: SEO e acessibilidade em 90 ou mais.
<!-- modulo:supabase -->
- [ ] Supabase > Authentication > URL Configuration: Site URL e redirecionamentos com o domínio de
      produção.
<!-- /modulo:supabase -->

## 7. Depois do lançamento

- [ ] GitHub > Settings > Code security: Dependabot alerts e security updates ligados. Os PRs de
      versão já chegam pela `.github/dependabot.yml`, para a `dev`.
- [ ] Lembrete anual: renovar o `Expires` do `security.txt`.
- [ ] HSTS com `preload` é opcional e leva meses para desfazer. Só com todo subdomínio em `https`, e
      com uma ADR.
