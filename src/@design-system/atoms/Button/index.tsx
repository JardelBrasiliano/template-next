import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import * as S from './styles'

/** Papel do botão na tela: `primary` é a ação principal, `danger` apaga ou desfaz de vez. */
export type ButtonVariant = 'primary' | 'secondary' | 'danger'

/** Props do {@link Button}. Aceita também os atributos nativos de `<button>`. */
export interface ButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /** Papel do botão. Use um `primary` por tela. Padrão: `primary`. */
  variant?: ButtonVariant
  /** Ocupa a largura toda do contêiner. */
  block?: boolean
  /** Enquanto envia: troca o texto por `busyLabel`, marca `aria-busy` e ignora cliques. */
  busy?: boolean
  /** Texto mostrado durante `busy`, no gerúndio ("Salvando"). Padrão: "Enviando". */
  busyLabel?: string
  /** Texto com verbo, sem caixa alta ("Salvar", "Ver detalhes"). */
  children: ReactNode
}

/**
 * Dispara uma ação, com 48px de altura e três papéis visuais.
 *
 * @remarks
 * `busy` não usa `disabled`: o botão mantém a cor, não repassa o `onClick` e vira `type="button"`,
 * o que evita envio duplo. O tipo padrão é `button`, então dentro de `<form>` passe
 * `type="submit"` no botão que envia. Use `disabled` só para ação impossível.
 *
 * @example
 * ```tsx
 * <Button type="submit" block busy={isPending} busyLabel="Salvando">
 *   Salvar
 * </Button>
 * ```
 */
export function Button({
  variant = 'primary',
  block = false,
  busy = false,
  busyLabel = 'Enviando',
  type = 'button',
  onClick,
  children,
  ...rest
}: ButtonProps): ReactNode {
  return (
    <S.Root
      {...rest}
      type={busy ? 'button' : type}
      variant={variant}
      block={block}
      aria-busy={busy ? true : undefined}
      onClick={busy ? undefined : onClick}
    >
      {busy ? <span role="status">{busyLabel}</span> : children}
    </S.Root>
  )
}
