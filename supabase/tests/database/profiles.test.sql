-- Uma conta não lê nem muda o perfil de outra. A violação não dá erro, só zero linhas, por isso o
-- teste é obrigatório. Rode com `pnpm test:db`, com o banco no ar.
begin;

create extension if not exists pgtap with schema extensions;

select plan(8);

insert into auth.users (id, email)
values
  ('00000000-0000-0000-0000-0000000000a1', 'a@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@example.com');

select is(
  (select count(*)::int from public.profiles
   where id in ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b2')),
  2,
  'o cadastro cria o perfil por gatilho'
);

select ok(
  not has_table_privilege('anon', 'public.profiles', 'select'),
  'visitante não lê perfil'
);

-- A partir daqui, como a conta A.
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';

select is((select count(*)::int from public.profiles), 1, 'A vê um perfil só');
select is(
  (select id from public.profiles),
  '00000000-0000-0000-0000-0000000000a1'::uuid,
  'e é o dela'
);

select lives_ok(
  $$update public.profiles set display_name = 'Conta A'$$,
  'A muda o próprio nome, mesmo sem where'
);

select throws_ok(
  $$update public.profiles set id = '00000000-0000-0000-0000-0000000000c3'$$,
  '42501',
  null,
  'A não muda o dono da linha'
);

select throws_ok(
  $$insert into public.profiles (id) values ('00000000-0000-0000-0000-0000000000c3')$$,
  '42501',
  null,
  'A não cria perfil'
);

reset role;

select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-0000000000b2'),
  null,
  'o nome de B continua intacto'
);

select * from finish();
rollback;
