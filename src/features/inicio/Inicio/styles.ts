import { css } from '@/styled-system/css'
import { styled } from '@/styled-system/jsx'

export const Main = styled('main', {
  base: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6',
    width: '100%',
    maxWidth: 'content',
    marginInline: 'auto',
    padding: '4',
    // modulo:responsivo
    md: { padding: '8' },
    // /modulo:responsivo
  },
})

export const Title = styled('h1', { base: { textStyle: 'display' } })

export const Lead = styled('p', { base: { color: 'ink.muted' } })

export const List = styled('ul', {
  base: {
    display: 'grid',
    gap: '3',
    listStyle: 'none',
    // modulo:responsivo
    md: { gridTemplateColumns: 'repeat(2, 1fr)' },
    // /modulo:responsivo
  },
})

export const Item = styled('li', {
  base: {
    padding: '4',
    background: 'surface',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'line',
    borderRadius: 'card',
  },
})

export const itemTitle = css({ textStyle: 'bodyStrong' })
