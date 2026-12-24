# Deploy na Vercel

Nenhum segredo entra no repositório: ele fica no painel da Vercel. A trava `check-segredos` recusa o
commit com chave colada. A chave já foi para o GitHub? Apagar não basta: gere outra no serviço e troque
na Vercel.

## Primeira vez

Antes do primeiro deploy de produção, siga `lancamento.md`: marcadores, HTTPS, WAF e buscadores.

1. Na Vercel, importe o repositório. O framework é detectado, e o build é `pnpm build`.
2. Em Settings > Git, confira que a branch de produção é a `main`. A `dev` e os PRs ganham endereço
   de prévia.
3. Em Settings > Environment Variables, crie cada variável do `.env.example`. Marque como sensível a
   que não começa com `NEXT_PUBLIC_`, e use valores diferentes em Production e Preview.
4. Publique e abra a página inicial.
5. Domínio próprio: Settings > Domains, e aponte o DNS como a tela pedir.
<!-- modulo:supabase -->

## Supabase remoto

1. Crie o projeto em [supabase.com](https://supabase.com), na região mais perto do público.
2. Ligue o repositório ao projeto: `pnpm exec supabase link`.
3. Confira o que vai mudar: `pnpm exec supabase db push --dry-run`. Depois aplique com
   `pnpm exec supabase db push`. **Quem roda é você**: a IA é bloqueada neste comando.
4. Em Authentication, ligue a confirmação de e-mail, configure um SMTP próprio e ponha o domínio do
   site em Site URL e nos redirecionamentos.
5. Copie a URL e a chave publishable para a Vercel. A chave secret não é usada pelo template.

Migration vai antes do código que depende dela. Para remover uma coluna, publique primeiro o código
que não a usa.
<!-- /modulo:supabase -->

## A cada entrega

1. `/auditar`, PR para a `dev`, CI verde.
2. Na `dev`, `/auditar producao`. Confere a segurança do que mudou desde a última publicação e, no
   primeiro lançamento, de tudo: rotas, login, variáveis e dados.
3. PR da `dev` para a `main`. O merge publica em produção. Aqui o CI roda também o `pnpm audit`: falha
   alta ou crítica em pacote de produção se resolve atualizando o pacote.
4. Deu errado: na Vercel, Deployments > a anterior > Instant Rollback. Depois corrija com calma.
