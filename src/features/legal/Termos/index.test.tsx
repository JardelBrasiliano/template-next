import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Termos } from './index'

describe('Termos', () => {
  it('mostra o título, a data da revisão e leva para a política de privacidade', () => {
    render(<Termos />)

    expect(screen.getByRole('heading', { level: 1, name: 'Termos de uso' })).toBeVisible()
    expect(screen.getByText(/Última atualização/)).toBeVisible()
    expect(screen.getByRole('link', { name: 'política de privacidade' })).toHaveAttribute(
      'href',
      '/privacidade',
    )
  })
})
