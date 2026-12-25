import { getMeasurementId } from './config'
import { readConsent } from './consent'
import type { AnalyticsEventName, AnalyticsEvents } from './events'
import { keepCampaign } from './url'

declare global {
  interface Window {
    /** Fila de comandos que o script do Google lê. */
    dataLayer?: unknown[]
  }
}

let isStarted = false
let lastLocation: string | null = null
// Numa carga completa, o efeito da tela roda antes de o aceite ser lido. O evento espera a visita.
let waiting: [event: string, params: object][] = []

function gtag(..._command: unknown[]): void {
  window.dataLayer ??= []
  // eslint-disable-next-line prefer-rest-params -- o gtag.js só entende o objeto `arguments`, não um array
  window.dataLayer.push(arguments)
}

function externalReferrer(): string {
  return document.referrer.startsWith(window.location.origin) ? '' : document.referrer
}

/** Envia a visita. Na primeira, carrega o script do Google: antes do aceite, nem ele é baixado. */
export function trackPageView(measurementId: string, path: string): void {
  Reflect.set(window, `ga-disable-${measurementId}`, false)
  // O título fica de fora: ele pode ter o nome de uma pessoa ou de um pedido.
  const page = {
    page_location: `${window.location.origin}${path}${keepCampaign(window.location.search)}`,
    page_title: path,
    page_referrer: lastLocation ?? externalReferrer(),
  }
  lastLocation = page.page_location

  if (!isStarted) {
    isStarted = true
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
    gtag('js', new Date())
    gtag('config', measurementId, {
      ...page,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
    document.head.append(script)
  }
  // Vale também para os eventos seguintes, que levariam o endereço com id e busca.
  gtag('set', page)
  gtag('event', 'page_view', page)
  for (const [event, params] of waiting) gtag('event', event, params)
  waiting = []
}

/** Para a medição e apaga os cookies do GA4, quando a pessoa recusa ou muda de ideia. */
export function stopTracking(measurementId: string): void {
  Reflect.set(window, `ga-disable-${measurementId}`, true)
  waiting = []
  const names = document.cookie
    .split('; ')
    .map((cookie) => cookie.split('=')[0] ?? '')
    .filter((name) => /^_ga(_|$)/.test(name))
  // O GA4 grava no domínio principal, e o navegador só apaga com o domínio igual ao da gravação.
  const parts = window.location.hostname.split('.')
  const domains = parts.map((_, index) => `; domain=${parts.slice(index).join('.')}`)
  for (const name of names) {
    for (const domain of ['', ...domains]) document.cookie = `${name}=; path=/; max-age=0${domain}`
  }
}

/**
 * Registra um passo do funil. Sem o aceite dos cookies, ou com a medição desligada, não faz nada.
 *
 * @remarks
 * Chame no evento que confirma a ação, como o `onSuccess` da gravação, e não no clique. Não precisa de
 * `await`, e uma falha do Google não chega à tela.
 *
 * @param event - Nome do evento, de {@link AnalyticsEvents}.
 * @param args - Parâmetros, exigidos só quando o evento tem algum.
 *
 * @example
 * trackEvent('sign_up')
 * trackEvent('view_offer', { place: 'inicio' })
 */
export function trackEvent<TName extends AnalyticsEventName>(
  event: TName,
  ...args: AnalyticsEvents[TName] extends undefined ? [] : [params: AnalyticsEvents[TName]]
): void {
  if (getMeasurementId() === null || readConsent() !== 'granted') return
  const params = args[0] ?? {}
  if (isStarted) gtag('event', event, params)
  else waiting.push([event, params])
}
