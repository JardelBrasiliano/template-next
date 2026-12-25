import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ID = 'G-ABC1234567'
const route = vi.hoisted(() => ({ pathname: '/', params: {} as Record<string, string> }))

vi.mock('next/navigation', () => ({
  useParams: () => route.params,
  usePathname: () => route.pathname,
}))

/** Módulos novos a cada teste: o script do Google só entra uma vez por página. */
async function load(): Promise<{ App: () => ReactNode; module: typeof import('../index') }> {
  vi.resetModules()
  const analytics = await import('../index')
  const App = (): ReactNode => (
    <>
      <analytics.Analytics />
      <analytics.CookiePreferences />
    </>
  )
  return { App, module: analytics }
}

const googleScripts = (): number => document.head.querySelectorAll('script[src*="gtag/js"]').length
const commands = (): unknown[][] =>
  (window.dataLayer ?? []).map((item) => Array.from(item as ArrayLike<unknown>))
const sent = (name: string): unknown[] =>
  commands().flatMap(([type, event, params]) =>
    type === 'event' && event === name ? [params] : [],
  )

describe('Analytics', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', ID)
    window.localStorage.clear()
    window.dataLayer = undefined
    document.head.replaceChildren()
    window.history.replaceState(null, '', '/')
    Object.assign(route, { pathname: '/', params: {} })
  })

  afterEach(() => vi.unstubAllEnvs())

  it('antes da resposta, não baixa o script nem guarda evento', async () => {
    const { App, module } = await load()
    render(<App />)
    module.trackEvent('sign_up')

    expect(screen.getByRole('region', { name: 'Cookies' })).toBeInTheDocument()
    expect(googleScripts()).toBe(0)
    expect(commands()).toEqual([])
  })

  it('com o aceite, mede a visita e os eventos, com o anúncio negado', async () => {
    const { App, module } = await load()
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Aceitar' }))
    module.trackEvent('view_offer', { place: 'inicio' })

    expect(screen.queryByRole('region', { name: 'Cookies' })).not.toBeInTheDocument()
    expect(googleScripts()).toBe(1)
    expect(sent('page_view')).toHaveLength(1)
    expect(sent('view_offer')).toEqual([{ place: 'inicio' }])
    expect(commands()[0]).toEqual([
      'consent',
      'default',
      expect.objectContaining({ ad_storage: 'denied', ad_user_data: 'denied' }),
    ])
  })

  it('com a recusa, nada sai, e a pergunta não volta na próxima visita', async () => {
    const first = await load()
    const { unmount } = render(<first.App />)
    await userEvent.click(screen.getByRole('button', { name: 'Recusar' }))
    first.module.trackEvent('sign_up')
    unmount()

    const second = await load()
    render(<second.App />)

    expect(screen.queryByRole('region', { name: 'Cookies' })).not.toBeInTheDocument()
    expect(googleScripts()).toBe(0)
    expect(commands()).toEqual([])
  })

  it('o endereço vai sem id, sem busca e com a campanha', async () => {
    window.localStorage.setItem('cookie-consent', 'granted')
    window.history.replaceState(null, '', '/pedidos/8f3a?utm_source=insta&busca=maria')
    Object.assign(route, { pathname: '/pedidos/8f3a', params: { id: '8f3a' } })
    const { App } = await load()
    const { rerender } = render(<App />)

    expect(sent('page_view')).toEqual([
      expect.objectContaining({
        page_location: `${window.location.origin}/pedidos/[id]?utm_source=insta`,
        page_title: '/pedidos/[id]',
      }),
    ])
    expect(JSON.stringify(commands())).not.toMatch(/8f3a|maria/)

    // Outro pedido é outra visita, mesmo com o endereço limpo igual.
    Object.assign(route, { pathname: '/pedidos/77', params: { id: '77' } })
    rerender(<App />)
    expect(sent('page_view')).toHaveLength(2)
    expect(googleScripts()).toBe(1)
  })

  it('o evento disparado ao abrir a página espera a visita e sai depois dela', async () => {
    window.localStorage.setItem('cookie-consent', 'granted')
    const { App, module } = await load()
    module.trackEvent('view_offer', { place: 'retorno' })
    expect(commands()).toEqual([])
    render(<App />)

    const events = commands().flatMap(([type, name]) => (type === 'event' ? [name] : []))
    expect(events).toEqual(['page_view', 'view_offer'])
  })

  it('mudar de ideia para a medição, apaga os cookies do GA4 e devolve o foco', async () => {
    const { App, module } = await load()
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Aceitar' }))
    document.cookie = '_ga=GA1.1.1; path=/'
    document.cookie = '_ga_ABC1234567=GS1; path=/'
    document.cookie = 'sessao=1; path=/'

    const reopen = screen.getByRole('button', { name: 'Preferências de cookies' })
    await userEvent.click(reopen)
    expect(screen.getByRole('region', { name: 'Cookies' })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Recusar' }))
    module.trackEvent('sign_up')

    expect(document.cookie).toBe('sessao=1')
    expect(Reflect.get(window, `ga-disable-${ID}`)).toBe(true)
    expect(sent('sign_up')).toEqual([])
    expect(reopen).toHaveFocus()
  })

  it('sem o ID, não pergunta nada', async () => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', '')
    const { App } = await load()
    const { container } = render(<App />)

    expect(container).toBeEmptyDOMElement()
  })
})
