import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Privacidade } from './index'

describe('Privacidade', () => {
  it('mostra o controlador, os direitos do titular e o canal para pedir', () => {
    render(<Privacidade />)

    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidade' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Quem cuida dos seus dados' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Seus direitos' })).toBeVisible()
    expect(screen.getByText(/revogação do consentimento/)).toBeVisible()
    expect(screen.getAllByText(/\[EMAIL_DO_ENCARREGADO\]/).length).toBeGreaterThan(0)
  })

  it('leva para os termos de uso', () => {
    render(<Privacidade />)

    expect(screen.getByRole('link', { name: 'termos de uso' })).toHaveAttribute('href', '/termos')
  })
})
