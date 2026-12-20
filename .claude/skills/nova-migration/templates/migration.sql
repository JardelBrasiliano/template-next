-- [O que muda e por quê, em uma frase.]

create table public.[tabela] (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- [colunas]
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index [tabela]_user_id_idx on public.[tabela] (user_id);

create trigger [tabela]_set_updated_at
before update on public.[tabela]
for each row execute function public.set_updated_at();

alter table public.[tabela] enable row level security;

revoke all on public.[tabela] from anon, authenticated;
grant select, delete on public.[tabela] to authenticated;
grant insert ([colunas]), update ([colunas]) on public.[tabela] to authenticated;

create policy "[tabela]_select_own" on public.[tabela]
for select to authenticated
using (user_id = (select auth.uid()));

create policy "[tabela]_insert_own" on public.[tabela]
for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "[tabela]_update_own" on public.[tabela]
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "[tabela]_delete_own" on public.[tabela]
for delete to authenticated
using (user_id = (select auth.uid()));
