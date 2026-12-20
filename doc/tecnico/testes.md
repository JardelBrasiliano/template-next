# Testes

| Tipo | Onde | Comando |
| --- | --- | --- |
| Função, service, componente | `src/**/*.test.ts(x)`, ao lado do arquivo | `pnpm test` |
| Regra do repositório, hooks e scripts | `tests/*.test.ts` | `pnpm test` |
| Banco e permissões (pgTAP) | `supabase/tests/database/` | `pnpm test:db` <!-- linha:supabase --> |
| Navegador | `tests/e2e/`, com o módulo `e2e` ligado | `pnpm test:e2e` |

## Quando é obrigatório

A pergunta: se isto quebrar, alguém percebe olhando a tela? Se não, o teste é obrigatório.

- Cálculo, total, regra de negócio (RNxx).
- Tradução de formato e de erro no service.
- Toda função de `src/utils/`: ela serve a 2+ lugares.
- Cada critério de aceite da spec.
- Isolamento entre contas, em toda tabela nova. <!-- linha:supabase -->

## Como escrever

- Teste o que a pessoa vê e faz (`getByRole`, `userEvent`), não a implementação.
- Veja o teste falhar uma vez pelo motivo certo antes de confiar nele.
- Antes de comparar com uma lista lida, confirme que ela não está vazia. Duas listas vazias são iguais.
- Monte o estado no `beforeEach`. Teste não depende da ordem.
- O fuso é UTC (`vitest.config.mts`). Função de data recebe o fuso por parâmetro.
- `Intl` com moeda usa espaço não quebrável: compare com a própria função de formatação.
<!-- modulo:supabase -->

## pgTAP

- `throws_ok` com 4 argumentos: `throws_ok(sql, '42501', null, 'descrição')`. Com 3, a descrição vira
  mensagem esperada.
- `update` e `delete` barrados por policy afetam zero linhas, sem erro. Teste o valor que ficou.
- Para testar como uma conta: `set local role authenticated` e `request.jwt.claims` com o `sub`.
- O arquivo roda em `begin` e `rollback`.
<!-- /modulo:supabase -->
