import { styled } from '@/styled-system/jsx'

export const Footer = styled('footer', {
  base: {
    width: '100%',
    maxWidth: 'content',
    marginInline: 'auto',
    padding: '4',
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: 'line',
    // modulo:responsivo
    md: { paddingInline: '8' },
    // /modulo:responsivo
  },
})

export const Links = styled('ul', {
  base: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4',
    listStyle: 'none',
    textStyle: 'support',
    '& a': { color: 'brand.text', textDecoration: 'underline' },
  },
})
