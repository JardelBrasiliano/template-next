import { styled } from '@/styled-system/jsx'

export const Main = styled('main', {
  base: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '4',
    maxWidth: 'content',
    marginInline: 'auto',
    padding: '4',
  },
})

export const Title = styled('h1', { base: { textStyle: 'title' } })

export const Text = styled('p', { base: { color: 'ink.muted' } })
