import { getMeasurementId } from './config'

// Lista do Google para o GA4 sem anúncios:
// https://developers.google.com/tag-platform/security/guides/csp
// O script entra pelo `'strict-dynamic'`, porque quem o cria é um script nosso, com nonce.
const isEnabled = getMeasurementId() !== null

/** Origens que o GA4 chama por `fetch`. Vazio sem `NEXT_PUBLIC_GA_MEASUREMENT_ID`. */
export const ANALYTICS_CONNECT_SOURCES: readonly string[] = isEnabled
  ? ['https://www.googletagmanager.com', 'https://*.google-analytics.com', 'https://*.google.com']
  : []

/** Origens de imagem do GA4. Vazio sem `NEXT_PUBLIC_GA_MEASUREMENT_ID`. */
export const ANALYTICS_IMAGE_SOURCES: readonly string[] = isEnabled
  ? ['https://www.googletagmanager.com', 'https://*.google-analytics.com']
  : []
