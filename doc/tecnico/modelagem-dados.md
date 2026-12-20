# Modelagem de dados

A verdade é `supabase/migrations/`. Este arquivo guarda as regras, não o desenho das tabelas.

## Regras

- Tabela e coluna em inglês, `snake_case`, tabela no plural.
- Chave primária `id uuid`. Tabela de dono único usa o `id` de `auth.users` (como `profiles`).
- Toda tabela tem `created_at`. A editável tem `updated_at`, mantido pelo gatilho `set_updated_at`.
- Data e hora em `timestamptz`; dia sem hora em `date`. Dinheiro em centavos, `integer`.
- `not null` é o padrão. Coluna que aceita nulo tem um motivo.
- Regra que o banco consegue garantir vira `check`, `unique` ou chave estrangeira, não só validação
  na tela.
- Toda chave estrangeira tem índice e diz o que acontece ao apagar (`on delete`).
- Valor derivado não é guardado: calcule numa view ou função. Se precisar guardar, escreva o porquê
  numa ADR.

## Mudar o banco

1. `/nova-migration` cria a migration, a policy e o teste.
2. Migration que já está num commit não muda: crie outra.
3. `pnpm db:reset`, `pnpm db:types`, `pnpm test:db`. O `database.types.ts` entra no mesmo commit.
4. Apagar ou renomear coluna é destrutivo: pare e pergunte ao dono.

## Duas pessoas editando a mesma linha

Se isso pode acontecer, o `update` compara o `updated_at` lido. Zero linhas é conflito, não sucesso.
