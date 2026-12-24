import { styled } from '@/styled-system/jsx'

export const Root = styled('section', {
  base: {
    position: 'fixed',
    insetInline: '4',
    bottom: '4',
    zIndex: '10',
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    maxWidth: 'content',
    marginInline: 'auto',
    padding: '4',
    background: 'surface',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'line',
    borderRadius: 'card',
    // modulo:responsivo
    md: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    // /modulo:responsivo
  },
})

export const Text = styled('p', {
  base: {
    textStyle: 'support',
    '& a': { color: 'brand.text', textDecoration: 'underline' },
  },
})

// Colunas iguais: nenhum dos dois botões chama mais atenção.
export const Actions = styled('div', {
  base: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3', flexShrink: '0' },
})
