---
name: roteiro-manual
description: Prepara e conduz a conferência manual de um fluxo crítico no navegador, antes do PR. Use em fluxo com login, e-mail, sessão, pagamento ou exclusão de dado. Não use para tela isolada nem no lugar dos testes automáticos.
argument-hint: "<fluxo ou NNN>"
disable-model-invocation: true
---

# roteiro-manual

Pega o que o teste não pega: link que abre no lugar errado, sessão que fica presa, texto que confunde.
Fluxo: `$ARGUMENTS`

1. Leia os critérios de aceite da spec do fluxo.
2. Monte o roteiro com `templates/roteiro.md`, até 12 passos. Inclua sempre: recarregar no meio, voltar
   pelo navegador, clicar duas vezes em enviar, e cair a rede.
3. Pergunte: o dono percorre sozinho, ou você dirige o navegador (se houver ferramenta para isso)?
4. Prepare o ambiente:
   - só ambiente local. Confira o **endereço** das variáveis, sem mostrar nenhum valor secreto;
   - só dado de teste, com e-mail novo `@example.com` a cada rodada;
   - porta 3000 livre. Servidor aberto antes de mudar o `.env` segue com o antigo.
<!-- modulo:supabase -->
   - `pnpm db:status` mostra o banco no ar. Os e-mails locais caem em `http://127.0.0.1:54324`.
<!-- /modulo:supabase -->
5. Percorra passo a passo e anote o que apareceu, não o que deveria aparecer. Falhou 2 vezes no mesmo
   clique? Pare e pergunte.
6. Entregue a tabela preenchida e, fora dela, só o que falhou: causa provável e correção. Não corrija
   sem o sim.
7. Apague os dados de teste pela própria tela: isso também testa a exclusão.
