-- [tabela]: uma conta não lê, não muda e não apaga a linha de outra.
begin;

create extension if not exists pgtap with schema extensions;

select plan(5);

insert into auth.users (id, email)
values
  ('00000000-0000-0000-0000-0000000000a1', 'a@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@example.com');

insert into public.[tabela] (user_id, [coluna])
values
  ('00000000-0000-0000-0000-0000000000a1', '[valor de A]'),
  ('00000000-0000-0000-0000-0000000000b2', '[valor de B]');

select ok(not has_table_privilege('anon', 'public.[tabela]', 'select'), 'visitante não lê');

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';

select is((select count(*)::int from public.[tabela]), 1, 'A vê só a própria linha');

select throws_ok(
  $$insert into public.[tabela] (user_id, [coluna])
    values ('00000000-0000-0000-0000-0000000000b2', 'x')$$,
  '42501',
  null,
  'A não cria linha em nome de B'
);

-- Sem `where`: se a policy falhar, isto alcança a linha de B.
update public.[tabela] set [coluna] = 'mudado por A';
delete from public.[tabela];

reset role;

select is(
  (select [coluna] from public.[tabela] where user_id = '00000000-0000-0000-0000-0000000000b2'),
  '[valor de B]',
  'a linha de B continua intacta'
);
select is(
  (select count(*)::int from public.[tabela] where user_id = '00000000-0000-0000-0000-0000000000a1'),
  0,
  'A apaga a própria linha'
);

select * from finish();
rollback;
