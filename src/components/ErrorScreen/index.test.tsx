import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import { ErrorScreen } from './index'

it('diz o que fazer e tenta de novo ao clicar', async () => {
  const onRetry = vi.fn()
  render(<ErrorScreen onRetry={onRetry} />)

  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))

  expect(onRetry).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('alert')).toHaveTextContent('Confira sua conexão')
})
