import { cva } from '@/styled-system/css'

export const button = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    minHeight: 'control',
    paddingInline: '4',
    textStyle: 'bodyStrong',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: 'control',
    cursor: 'pointer',
    textDecoration: 'none',
    // `disabled` é para ação impossível. Vale sobre qualquer variante.
    _disabled: {
      background: 'surface.muted',
      color: 'ink.muted',
      borderColor: 'transparent',
      cursor: 'not-allowed',
    },
    '&[aria-busy="true"]': { cursor: 'progress' },
  },
  variants: {
    variant: {
      primary: {
        background: 'brand',
        color: 'brand.on',
        '&:active:not(:disabled)': { background: 'brand.pressed' },
      },
      secondary: {
        background: 'surface',
        color: 'ink',
        borderColor: 'line',
        '&:active:not(:disabled)': { background: 'surface.muted' },
      },
      danger: {
        background: 'danger.fill',
        color: 'danger.on',
      },
    },
    // Só largura: não toca nas propriedades de `variant`, então dispensa compoundVariants.
    block: {
      true: { display: 'flex', width: '100%' },
    },
  },
  defaultVariants: { variant: 'primary' },
})
