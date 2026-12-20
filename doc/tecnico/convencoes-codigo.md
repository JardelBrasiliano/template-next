# Convenções de código

## Idioma

Identificador em inglês: arquivo, função, tipo, campo, prop. Em português ficam a rota, a pasta de
domínio e de tela em `features/`, e o texto exibido. Texto em PT-BR com acentos.

## Nomes

| Item | Forma |
| --- | --- |
| Pasta de tela e de componente | `PascalCase` |
| Pasta de domínio | `kebab-case` |
| Função | verbo e contexto: `createOrder` |
| Booleano | `is`, `has`, `can` |
| Evento em prop | `onX`; função que o trata, `handleX` |

## TypeScript

- `strict`, sem `any`. Dado de fora entra como `unknown` e passa por schema.
- Função exportada declara o retorno. Exceção: `*.queries.ts`, em que anotar perde o tipo da chave.
- `@ts-expect-error` só com o motivo no comentário. `@ts-ignore` é proibido.
- `eslint-disable` só na linha, com a regra nomeada e o motivo depois de `--`.
- Símbolo exportado novo ou alterado em `src/` leva TSDoc (skill `tsdoc`).

## Arquivos de uma tela

| Situação | Obrigatório |
| --- | --- |
| Busca dado | `Loading.tsx` e `Empty.tsx`; a falha cai no `error.tsx` |
| Detalhe de uma entidade | `Loading.tsx`, e `not-found.tsx` na rota |
| Estática | nenhum |

Vazio de cadastro e vazio de filtro são textos diferentes: um convida a criar, o outro oferece limpar
o filtro.

## Estilo (Panda CSS)

- Todo `css()` e `styled()` fica em `styles.ts`. O `index.tsx` faz `import * as S from './styles'`.
- Variação visual é `recipe.ts`, não classe condicional montada na tela.
- Valor vem de token semântico. Valor calculado em runtime vai em `style` ou variável CSS, porque o
  Panda só enxerga o que está escrito no código.
- Borda de um lado só usa as três propriedades (`borderRightWidth`, `Style`, `Color`). Misturar
  `borderRight` com `borderColor` deixa a ordem do CSS gerado decidir.
- Duas variantes que tocam a mesma propriedade vão para `compoundVariants`, pelo mesmo motivo.
<!-- modulo:responsivo -->
- Mobile-first: o estilo base é o do celular, e `sm`, `md`, `lg`, `xl` só acrescentam. O conteúdo é o
  mesmo em toda largura.
<!-- /modulo:responsivo -->

## Servidor e cliente

`page.tsx` é Server Component. `'use client'` fica no arquivo mais baixo possível.

## Formulário

- React Hook Form com `valibotResolver`, schema em `schema.ts`.
- Rótulo sempre visível; a regra fica em texto junto ao campo, não no placeholder.
- O erro aparece no campo e diz o que fazer.
- Enviando, o botão usa `busy`. Falha de rede não limpa o que foi digitado.

## Custom hook

Só com transformação pesada, estado que 2+ telas dividem ou efeito com limpeza. Embrulhar uma query
não é motivo.

## Commits

Conventional Commits, assunto em português, até 72 caracteres: `feat(pedidos): adiciona filtro`.
