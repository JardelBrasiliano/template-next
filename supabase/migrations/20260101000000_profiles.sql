-- Perfil de cada conta. A linha nasce por gatilho no cadastro, e só o dono a lê e altera.
-- Serve de modelo para tabela nova: RLS ligado, GRANT explícito e uma policy por operação.

-- Mantém `updated_at` sem depender de quem escreve. Reaproveite em toda tabela editável.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
-- Só a coluna que a pessoa pode mudar. `id` e datas ficam com o banco.
grant update (display_name) on public.profiles to authenticated;

-- `(select auth.uid())` é calculado uma vez por consulta; solto, seria uma vez por linha.
create policy "profiles_select_own" on public.profiles
for select to authenticated
using (id = (select auth.uid()));

create policy "profiles_update_own" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Sem policy de insert (o gatilho cria) nem de delete (sai em cascata com a conta).

-- `security definer` porque quem se cadastra ainda não tem permissão de escrita na tabela. Não
-- recebe parâmetro, não devolve dado, e ninguém a executa pela API.
create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.create_profile_for_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.create_profile_for_new_user();
