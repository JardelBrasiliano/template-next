import { styled } from '@/styled-system/jsx'

// O texto legal é escrito em JSX simples (h2, p, ul) nas telas: o estilo vem daqui, por seletor.
export const Main = styled('main', {
  base: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    width: '100%',
    maxWidth: 'content',
    marginInline: 'auto',
    padding: '4',
    // Marcador longo, como o da base legal, não estoura a tela do celular.
    overflowWrap: 'anywhere',
    // modulo:responsivo
    md: { padding: '8' },
    // /modulo:responsivo
    '& h2': { textStyle: 'title', marginTop: '6' },
    '& p, & li': { textStyle: 'body' },
    '& ul': { display: 'flex', flexDirection: 'column', gap: '2', paddingLeft: '6' },
    '& ul li': { listStyleType: 'disc' },
    // O reset herda cor e sublinhado: sem isto, o link some no meio do texto.
    '& a': { color: 'brand.text', textDecoration: 'underline' },
  },
})

export const Title = styled('h1', { base: { textStyle: 'display' } })

export const UpdatedAt = styled('p', { base: { color: 'ink.muted' } })
