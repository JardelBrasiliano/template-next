# Checklist de RLS

**Tabela nova**
- [ ] `enable row level security` na mesma migration.
- [ ] `revoke all ... from anon, authenticated`, e depois só o `grant` necessário.
- [ ] `grant insert` e `grant update` por coluna. Dono, situação paga e datas não são da pessoa.
- [ ] Dono com `default auth.uid()`, `not null`, chave estrangeira e índice.

**Policy**
- [ ] Uma por operação (`select`, `insert`, `update`, `delete`), com `to authenticated`.
- [ ] `insert` tem `with check`. `update` tem `using` e `with check`.
- [ ] `(select auth.uid())`, nunca solto.
- [ ] Operação que não existe no produto fica sem policy, com um comentário dizendo por quê.
- [ ] Chave estrangeira para outra tabela da pessoa: o `with check` confere o dono da linha citada.
- [ ] A policy não consulta a própria tabela.
- [ ] `update` e `delete` têm uma policy de `select` que alcança a mesma linha.

**Teste pgTAP**
- [ ] Há dado das contas A e B antes de comparar.
- [ ] A lê só o dela.
- [ ] A não muda nem apaga o de B: confira o valor que ficou, porque não dá erro.
- [ ] A não cria linha em nome de B (`42501`).
- [ ] Visitante (`anon`) não lê.

**Função SQL**
- [ ] `set search_path = ''`, com nomes completos (`public.tabela`).
- [ ] `security invoker`, ou registro do motivo.
- [ ] `revoke execute ... from public`, e `grant` só a quem chama.

**Arquivos (Storage)**
- [ ] Bucket privado, com limite de tamanho e tipos aceitos.
- [ ] Policy confere a primeira pasta: `(storage.foldername(name))[1] = (select auth.uid())::text`.
