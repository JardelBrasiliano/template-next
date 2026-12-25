# Changelog do template

As mudanças do template por versão, no formato [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e com versão em [SemVer](https://semver.org/lang/pt-BR/). Major quebra o que o projeto já tem. Minor
acrescenta. Patch corrige.

O template não tem ADR: as decisões dele ficam aqui, na seção **Decisões** de cada versão, com o
porquê e as alternativas descartadas. O projeto criado a partir do template recebe este arquivo e
não o edita. As decisões do projeto ficam em `doc/tecnico/adr/`.

Como atualizar o projeto e como lançar uma versão: `doc/template/README.md`.

## [Não lançado]

## [1.0.2] - 2026-12-25

### Corrigido

- A `LICENSE` leva o titular do template, no lugar de `[ANO] [NOME]`. No projeto novo, o `/configurar`
  acrescenta o titular do projeto e mantém a linha do template, como a MIT exige.
- O `README.md` leva o nome do template no título, e o `configurar.mjs` o troca pelo nome do projeto. O
  comando de criação cita o repositório certo, e o Node mínimo é o do `package.json` (22.12).
- Desligar o módulo de banco não apaga mais do `README.md` a linha que pede Node, pnpm, `gh` e Claude Code.
- O `README.md` dizia que o projeto não recebe atualizações, e agora aponta o `pnpm template:atualizar`.

## [1.0.1] - 2026-12-25

### Corrigido

- `pnpm template:atualizar` troca, ou apaga, o arquivo `semente` que o projeto nunca alterou. Antes a
  versão velha ficava ao lado da nova: um projeto anterior à 1.0.0 terminava com `app/page.tsx` e
  `app/(publico)/page.tsx`, e o build quebrava. Semente alterada pelo projeto continua como está, e o
  relatório avisa que o template também mudou.
- O atualizador acusa `CONFLITO` quando dois arquivos de `src/app` atendem a mesma rota.
- `PROGRESS.md` e os tipos gerados do banco passam a ser do projeto no manifesto. O primeiro levaria o
  histórico do template, e os tipos saem do banco de cada projeto.

## [1.0.0] - 2026-12-24

### Adicionado

- Este changelog, como o registro das decisões do template.
- Modo template nas travas: enquanto o nome em `.projeto.json` é um marcador, mudança em
  `doc/tecnico/` e dependência nova pedem entrada aqui, em vez de ADR.
- CSP com nonce no `proxy.ts` e os headers de segurança em `next.config.ts`.
- Robots, sitemap, Open Graph, páginas legais e `security.txt`.
- `doc/tecnico/lancamento.md`, o checklist do primeiro deploy de produção, com WAF e rate limit.
- `scripts/design.mjs`, que importa o design e fotografa o app para o `revisor` comparar.
- `pnpm template:atualizar`, que leva o projeto para uma versão nova do template com merge de 3 vias,
  respeitando os módulos desligados. `doc/template/manifesto.json` diz o dono de cada arquivo.
- `template.origem` e `template.versao` em `.projeto.json`.
- Hook `pre-push` que recusa push do projeto para o repositório do template.
- Trava `check-manifesto`: no template, arquivo novo precisa de regra no manifesto.
- `pnpm mvp:limpar`: com todas as specs do MVP concluídas, lista os arquivos do MVP, os textos que o citam
  e o código sem uso (`knip`, sem virar dependência). Com `--aplicar`, apaga `mvp.md` e `prompt-mvp.md`,
  passa a lista "Feito à mão" para o roadmap e registra em `decisoes.md`. O `/implementar` e o início da
  sessão lembram enquanto a limpeza não for feita. As specs ficam, porque o `/ajustes` as lê.
- A trava de segredos recusa chave colada em qualquer arquivo de texto: pagamento, banco, IA, e-mail,
  nuvem, GitHub e chave privada. Os formatos estão em `scripts/travas/segredos.mjs`. Antes só olhava o
  nome das variáveis `NEXT_PUBLIC_`. A mensagem diz o tipo e a linha, nunca o valor.
- `/auditar producao`: antes do PR para a `main`, o `revisor` confere acesso a dado de outra conta, rotas,
  login, pagamento e gasto de API. Um script escolhe os arquivos sensíveis que mudaram e, sem nenhum, não
  abre agente. No primeiro lançamento, ou com `producao tudo`, lê todos.
- Módulo `analytics`, desligado: funil no GA4 com eventos tipados, banner de cookies e CSP. Nada é baixado
  nem enviado antes do aceite, e o endereço vai sem id e sem busca. Desligado, sobra só `src/@analytics/`
  com um encaixe vazio. Em projeto existente, ponha à mão `<Analytics />` no `app/layout.tsx`, antes do
  conteúdo, e `<CookiePreferences />` no rodapé: o atualizador não mexe nesses dois arquivos.
- `pnpm funil`, do módulo `analytics`: lê o GA4 e mostra, em até 25 linhas, a maior queda, o que piorou e
  os canais. Os passos vêm da tabela de `analytics.md`. Com o app no ar, o `/briefing` roda sozinho. Sem
  pacote novo, e a chave do Google é recusada se estiver dentro do projeto.
- O Vitest roda também os testes guardados em `modules/`, para o módulo desligado não quebrar em silêncio.
- O `/configurar` religa módulo com código e variáveis, e não só com arquivos novos. O módulo declara
  `encaixes/`, a versão vazia do que o app importa sempre, e `trechos`, as linhas do `.env.example`. A lista
  de módulos vem de `modules/` e do `.projeto.json`, e não mais do script.
- Job `pacotes` no CI: `pnpm audit --prod --audit-level high`, só no PR para a `main`.

### Mudado

- Spec concluída vai para `doc/specs/concluidas/NNN-nome/`, e reabrir a traz de volta. Quem move é
  o `marcar-status.mjs`. A numeração e a trava de spec congelada olham as duas pastas.
- Concluir a spec apaga o `plano.md`, e a spec só técnica sai inteira, a não ser que o `mvp.md` a cite. O
  `marcar-status.mjs` recusa concluir com tarefa por fazer ou com arquivo da pasta sem commit. Reabrir traz
  o plano do histórico, e o número de spec apagada não se repete. Em projeto existente, o
  `pnpm template:atualizar` apaga o plano das specs já concluídas; o das abertas fica.
- O `/auditar` aceita, no template, a entrada neste arquivo no lugar da ADR.
- Sem internet, a gravação falha na hora e a tela mostra o erro: `getQueryClient()` liga
  `networkMode: 'always'` nas mutations. Antes ela ficava pausada em "Salvando" e saía sozinha quando a
  rede voltava. Projeto existente pode tirar o `networkMode` repetido nas telas. Quem conta com o envio
  adiado declara `networkMode: 'online'` na mutation.
- O `planejador` recebe a lista das falhas que mais escaparam nas revisões (envio duplo, falta de internet,
  cache velho, texto de falha) e decide as que valem para a spec em "Foco de revisão". O `bloco.mjs` acusa
  o foco vazio. O `revisor` deixa de cobrar o `PROGRESS.md`, que só muda depois dele.
- O `/implementar` dá duas tarefas pequenas e seguidas ao mesmo `implementador`, com um commit. Quem junta
  é o `bloco.mjs`: até 10 arquivos e 6 critérios somados, sem misturar banco e tela.
- `revisor` e `critico-de-produto` têm `effort: high` e limite de turnos (30 e 12), para não herdar um nível
  mais caro da sessão nem ficar em laço.
- O `/auditar` lê só os commits que o `revisor` ainda não viu e avisa quando há mudança sem commit. O
  commit que fecha a spec leva a linha `Revisado: <base>..<fim>`. Sem a linha, como em projeto existente,
  ele lê tudo. A skill coordena em Sonnet e só abre o agente quando há o que ler.
- `/auditar` e `/revisar-codigo` rodam no agente `revisor`, só com as ferramentas de leitura e o
  Bash. Antes abriam o `general-purpose`, que começa com todas as ferramentas no contexto. O
  `/revisar-codigo` passa a usar sempre Opus; antes usava o modelo da sessão.
- O `/briefing` pergunta o objetivo do projeto (receita, uso, aprendizado ou cliente) e adapta as
  perguntas e o corte do MVP a ele. KPI, meta e prazo viram opcionais, e a "ação principal" ocupa o
  lugar da métrica norte. Nos modelos de spec e de roadmap, o campo `kpi` passa a ser `ajuda`. Projeto
  existente não precisa mudar nada: nenhum script lê esse campo.
- O `critico-de-produto` recebe a fase (antes de lançar ou no ar) e escolhe 2 ou 3 áreas entre produto,
  técnico, growth, negócio e risco. Traz o argumento mais forte contra a ideia e uma alternativa para
  cada problema. Aconselha e não bloqueia. A `/spec` contesta quando vê uma versão menor ou melhor.

### Corrigido

- O pacote do `/ajustes` lista os arquivos de uma spec que já está em `doc/specs/concluidas/`. A lista
  vinha vazia, ou com o que mudou depois do fechamento.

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

#### O projeto se atualiza com merge de 3 vias e o código da versão nova

- **Contexto:** o projeto nasce com `gh repo create --template`, que não guarda vínculo com o
  template. Uma correção no template não chegava aos projetos já criados.
- **Decisão:** `pnpm template:atualizar` baixa a versão de destino, roda o atualizador dela e compara
  base, projeto e destino arquivo por arquivo, pelo grupo de `doc/template/manifesto.json`. As duas
  versões passam antes pelo `configurar.mjs` com o nome e os módulos do projeto. O `package.json` só
  é listado. O commit que muda `template.versao` dispensa ADR: o registro é este arquivo.
- **Consequência:** cada arquivo novo do template precisa de regra no manifesto, e a trava cobra. A
  função `atualizar` mantém a assinatura entre versões. Atualizar pede rede e acesso ao repositório.
- **Descartado:** `git remote` com merge da tag, porque o histórico não é comum e o merge traria de
  volta o que o `/configurar` apagou. Só CHANGELOG e guia, porque ninguém aplica à mão dezenas de
  arquivos. Atualizar `package.json` sozinho, porque dependência nova pede avaliação do dono.

#### O plano e a spec técnica saem do repositório ao concluir

- **Contexto:** cada entrega deixava um `plano.md` que ninguém lia de novo, e spec de tarefa interna se
  misturava com a que descreve o produto.
- **Decisão:** o plano fica no git enquanto a spec está aberta e é apagado ao concluir. Fica a spec que muda
  algo que a pessoa vê, regra, dado ou permissão. A técnica é reconhecida por quatro frases exatas do modelo
  ("Nada muda para a pessoa.", "Nenhuma", "Nenhum" e "Nenhuma tela"); na dúvida, a spec fica.
- **Consequência:** o histórico do git é a única cópia do que saiu. Com squash no merge, o plano some
  também do histórico: reabrir pede `/plano`, e o número de uma spec técnica pode se repetir. Spec técnica
  apagada não reabre.
- **Descartado:** plano em `.trabalho/`, fora do git, porque se perde ao trocar de máquina ou limpar a
  pasta, e o `/ajustes` e o `/spec reabrir` dependem dele no histórico. Plano em `.claude/estado/planos/`, porque a
  trava de arquivos recusa a escrita ali e o Claude Code protege a pasta `.claude/`.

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
