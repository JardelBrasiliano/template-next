---
name: nova-migration
description: Cria migration com RLS, policies, grants e teste pgTAP, e regera os tipos. Use para qualquer mudança no banco, como tabela, coluna, policy, função SQL ou índice, e para corrigir migration já commitada. Não use para dado de exemplo (é o seed.sql).
argument-hint: "<o que muda no banco>"
---

# nova-migration

Mudança: `$ARGUMENTS`. Esta skill nunca toca no banco remoto.

1. Leia `doc/tecnico/modelagem-dados.md`. Tem tabela nova ou policy? Leia também
   `doc/tecnico/rls-e-permissoes.md`.
2. **Apaga ou renomeia tabela ou coluna, muda tipo ou limpa dado?** Pare. Diga o que se perde, proponha
   o caminho em duas entregas (criar o novo, migrar, só depois remover) e espere o sim.
3. `pnpm db:migration <nome_em_ingles>`. Nunca edite uma que já está num commit.
4. Escreva o SQL a partir de `templates/migration.sql`, e o teste a partir de `templates/teste.sql`, em
   `supabase/tests/database/<tabela>.test.sql`.
5. Percorra `references/checklist-rls.md`, item por item.
6. Banco local no ar? `pnpm db:status`. Se não, peça ao dono para abrir o Docker e rode `pnpm db:start`.
7. `pnpm db:reset`. Ele apaga o **banco local** e aplica tudo do zero: avise antes, se houver dado de
   teste.
8. `pnpm db:types` e `pnpm test:db`.
9. Veja o teste de isolamento falhar uma vez: afrouxe a policy na migration nova, rode, restaure.
10. Commit único com migration, teste, `database.types.ts` e o service que depende deles.

Função `security definer` nova: registre em `doc/tecnico/arquitetura.md`, com ADR.
