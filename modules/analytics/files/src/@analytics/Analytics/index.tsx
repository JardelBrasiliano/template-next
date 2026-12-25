'use client'

import { useParams, usePathname } from 'next/navigation'
import { type ReactNode, useEffect } from 'react'

import { getMeasurementId } from '../config'
import { useConsent } from '../consent'
import { ConsentBanner } from '../ConsentBanner'
import { stopTracking, trackPageView } from '../track'
import { cleanPath } from '../url'

function Tracker({ measurementId }: { measurementId: string }): ReactNode {
  const { choice } = useConsent()
  const pathname = usePathname()
  const path = cleanPath(pathname, useParams())

  // `pathname` entra porque /pedidos/1 e /pedidos/2 têm o mesmo `path`, e são duas visitas.
  useEffect(() => {
    if (choice === 'granted') trackPageView(measurementId, path)
    if (choice === 'denied') stopTracking(measurementId)
  }, [choice, measurementId, path, pathname])

  return <ConsentBanner />
}

/**
 * Pergunta sobre os cookies e, com o aceite, mede as visitas no GA4.
 *
 * @remarks
 * Fica uma vez só, no layout raiz e **antes** do conteúdo: o efeito dele roda primeiro, e o evento que
 * uma tela dispara ao abrir já sai com o endereço limpo. Sem `NEXT_PUBLIC_GA_MEASUREMENT_ID`, não mostra
 * nada e não mede.
 */
export function Analytics(): ReactNode {
  const measurementId = getMeasurementId()
  return measurementId ? <Tracker measurementId={measurementId} /> : null
}
