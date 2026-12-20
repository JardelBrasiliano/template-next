# DS_REFERENCE

Índice dos componentes do design system e seus estados. Atualize no mesmo commit que cria ou altera
um componente: referência desatualizada é pior que ausente. As regras estão em
`doc/tecnico/design-system.md`.

## Tokens

`tokens/`: cores semânticas (clara e escura), espaçamento de 4px, raios, tamanhos e `textStyle`.
Componente consome token semântico, nunca valor cru.

## Atoms

### Button

`atoms/Button/`: `recipe.ts` (variantes) e `styles.ts`.

| Prop        | Valores                                                    | Padrão     |
| ----------- | ---------------------------------------------------------- | ---------- |
| `variant`   | `primary`, `secondary`, `danger`                           | `primary`  |
| `block`     | `boolean`                                                  | `false`    |
| `busy`      | `boolean`: troca o texto, marca `aria-busy`, ignora clique | `false`    |
| `busyLabel` | texto no gerúndio                                          | `Enviando` |

Estados: padrão, pressionado (`:active`), foco visível (global), `disabled` (ação impossível),
`busy` (enviando). Altura mínima de 48px.

## Molecules, organisms, templates

Nenhum ainda. Cada um entra aqui quando nasce.
