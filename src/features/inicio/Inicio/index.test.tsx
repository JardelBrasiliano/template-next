import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Suspense } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'

import { resetExemploSource } from '@/services/exemplo/exemplo.source'

import { Inicio } from './index'

function renderWithQuery(ui: ReactNode): void {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <Suspense fallback={<p>carregando</p>}>{ui}</Suspense>
    </QueryClientProvider>,
  )
}

describe('Inicio', () => {
  beforeEach(() => {
    resetExemploSource()
  })

  it('mostra os itens do service', async () => {
    renderWithQuery(<Inicio />)

    expect(await screen.findByText('Segundo item')).toBeInTheDocument()
    expect(screen.getByText('Primeiro item')).toBeInTheDocument()
  })

  it('mostra o estado vazio quando não há item', async () => {
    resetExemploSource([])
    renderWithQuery(<Inicio />)

    expect(await screen.findByText(/Nenhum item ainda/)).toBeInTheDocument()
  })
})
