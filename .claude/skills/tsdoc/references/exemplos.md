# Exemplos

## Função

```ts
/**
 * Soma os itens do pedido, em centavos, já com desconto.
 *
 * @remarks
 * Item cancelado não entra. É o único cálculo de total do projeto.
 *
 * @param items - Itens como vêm do service, em qualquer ordem.
 * @returns O total, ou `0` para pedido vazio.
 */
export function sumOrder(items: OrderItem[]): number
```

## Hook

```ts
/**
 * Avisa quando a pessoa tenta sair com alteração não salva.
 *
 * @remarks
 * Cobre fechar a aba e recarregar. A navegação interna do Next não dispara o aviso.
 *
 * @param isDirty - `formState.isDirty` do React Hook Form.
 */
export function useUnsavedWarning(isDirty: boolean): void
```

## Componente

```tsx
/** Props do {@link StatusBadge}. */
export interface StatusBadgeProps {
  /** Situação do pedido, como vem do service. */
  status: OrderStatus
  /** Mostra só a cor. Use apenas ao lado do texto. Padrão: `false`. */
  compact?: boolean
}

/** Mostra a situação de um pedido com cor e texto. */
export function StatusBadge({ status, compact = false }: StatusBadgeProps): ReactNode
```

## Tipo e constante

```ts
/** Pedido como a tela recebe. Valores em centavos, datas em ISO. */
export type Order = v.InferOutput<typeof OrderSchema>

/** Máximo de itens por pedido (RN04). */
export const MAX_ITEMS = 20
```

## Demais e de menos

```ts
// De mais: repete o nome e o tipo.
/** Função que busca os pedidos. @param id - O id (string). @returns Retorna os pedidos. */

// Melhor:
/** Busca os pedidos da conta, do mais novo ao mais antigo. */
```
