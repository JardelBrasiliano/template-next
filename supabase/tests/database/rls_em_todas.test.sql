-- Toda tabela de `public` tem RLS ligado. Tabela nova sem RLS fica aberta para qualquer conta, e
-- nada na tela denuncia isso.
begin;

create extension if not exists pgtap with schema extensions;

select plan(2);

select isnt_empty(
  $$select 1 from pg_tables where schemaname = 'public'$$,
  'há tabela em public para conferir'
);

select is_empty(
  $$select tablename from pg_tables where schemaname = 'public' and not rowsecurity$$,
  'nenhuma tabela de public está sem RLS'
);

select * from finish();
rollback;
