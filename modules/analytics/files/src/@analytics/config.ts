const MEASUREMENT_ID = /^G-[A-Z0-9]{4,}$/

/**
 * ID da métrica do GA4, ou `null` quando a medição está desligada neste ambiente.
 *
 * @remarks
 * ID fora do formato também devolve `null`: medir é secundário, e um erro de digitação não pode
 * derrubar o site. O banner de cookies não apareceu em produção? Confira a variável.
 *
 * @returns O ID, como `G-ABC1234567`, ou `null`.
 */
export function getMeasurementId(): string | null {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ''
  return MEASUREMENT_ID.test(id) ? id : null
}
