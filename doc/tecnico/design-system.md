# Design system

`src/@design-system/` é UI pura: não importa `services/`, `features/`, `components/` nem
`next/navigation`. O índice do que existe é `DS_REFERENCE.md`, atualizado no mesmo commit.

## Níveis

`templates → organisms → molecules → atoms → tokens`. O import só desce.

## Entrada e promoção

Componente nasce em `_components/` da tela que o usa e sobe quando a **segunda** tela precisa, nunca
por antecipação. Ao subir, é movido: uma origem só. Componente que já vem no catálogo do design do
produto pode nascer aqui.

## Tokens

- Componente usa token semântico (`surface`, `ink`, `brand`), nunca cor ou medida crua.
- Só a `preset-base` do Panda está ligada: valor fora de `tokens/` não existe.
- Cor tem versão clara e escura. O tema segue o do sistema, só por CSS.
- A paleta e a fonte do template são neutras, para trocar pelas do produto. Mantenha os nomes.
- Contraste mínimo de 4,5:1 para texto.
<!-- modulo:responsivo -->
- Breakpoints em `tokens/spacing.ts`: `sm` 640, `md` 768, `lg` 1024, `xl` 1280.
<!-- /modulo:responsivo -->

## Recipe

`recipe.ts` guarda as variantes do elemento principal; `styles.ts`, o resto. Duas peças que só diferem
em conteúdo são um componente com prop, não dois.

## Contrato de componente

- Props tipadas, com TSDoc campo a campo.
- Alvo de toque de 48px, foco visível, rótulo acessível.
- Altura mínima em vez de fixa quando há texto.
- Estados cobertos: padrão, foco, pressionado, desabilitado e, se envia, ocupado.
- Teste de comportamento ao lado.
