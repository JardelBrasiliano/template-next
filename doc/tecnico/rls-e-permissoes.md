# RLS e permissões

A autorização é decidida no banco. A chave publishable é pública: qualquer um chama a API com ela, sem
passar pela tela.

## Regras

- Toda tabela de `public` tem RLS ligado na mesma migration que a cria. O teste `rls_em_todas` confere.
- Tabela nova não aparece na API sem `grant` explícito (`auto_expose_new_tables` desligado).
- Uma policy por operação. `insert` e `update` têm `with check`.
- `grant update (coluna)` limita o que pode mudar. Policy escolhe a linha; `grant`, a coluna.
- A identidade é `(select auth.uid())`. O `select` em volta faz o banco calcular uma vez por consulta,
  e não por linha.
- Policy não consulta a própria tabela: dá recursão infinita.
- `update` e `delete` só alcançam linha que também passa numa policy de `select`. Sem ela, afetam zero
  linhas, sem erro.
- Chave estrangeira não prova que a linha é da mesma pessoa. O `with check` confere o dono da linha
  citada.

## Padrão por tipo de tabela

| Tabela | Policy |
| --- | --- |
| De uma conta | `coluna_do_dono = (select auth.uid())` em cada operação |
| Cadastro lido por todos | `select` para `authenticated`; ninguém grava pela API |
| Compartilhada por grupo | `exists` na tabela de membros, com índice em `(user_id, group_id)` |
| Arquivo (Storage) | primeira pasta do caminho igual ao dono; bucket privado; endereço assinado |

## Função SQL

- `security invoker` por padrão: vale a RLS de quem chama.
- `security definer` só com registro em `arquitetura.md`, `set search_path = ''`, `revoke execute` de
  `public`, e lendo `auth.uid()` em vez de receber o dono por parâmetro.

## Chave secret

Ignora a RLS por completo. Só em `env.server.ts`, atrás de `server-only`, e com ADR. Nunca com
`NEXT_PUBLIC_`.

## Login

- `getClaims()` valida o token. `getSession()` só lê o cookie: não decida nada com ele no servidor.
- Login errado e e-mail que não existe dão a mesma mensagem.
