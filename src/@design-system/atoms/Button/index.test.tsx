import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './index'

describe('Button', () => {
  it('dispara o clique e não envia formulário por padrão', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Salvar</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('com busy anuncia o gerúndio e ignora o clique sem usar disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button busy busyLabel="Salvando" onClick={onClick}>
        Salvar
      </Button>,
    )

    const button = screen.getByRole('button')
    await userEvent.click(button)

    expect(onClick).not.toHaveBeenCalled()
    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Salvando')
    expect(screen.queryByText('Salvar')).not.toBeInTheDocument()
  })

  it('com busy não envia o formulário mesmo com type="submit"', () => {
    render(
      <Button busy type="submit">
        Salvar
      </Button>,
    )

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })
})
