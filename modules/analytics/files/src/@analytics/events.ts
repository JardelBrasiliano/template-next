/** Item de uma compra, no formato do GA4. */
export interface PurchaseItem {
  /** Código do plano ou do produto, igual ao do serviço de pagamento. */
  item_id: string
  /** Nome que aparece no relatório. */
  item_name: string
  /** Preço em reais, como `29.9`. */
  price?: number
}

/**
 * Os eventos do app e os parâmetros de cada um. `undefined`: evento sem parâmetro.
 *
 * @remarks
 * Evento novo entra aqui e no funil de `doc/tecnico/analytics.md`. Nunca envie nome, e-mail, telefone,
 * id de pessoa nem texto digitado: o GA4 proíbe, e a política de privacidade promete que não vai.
 * A visita (`page_view`) sai sozinha a cada troca de página.
 */
export interface AnalyticsEvents {
  /** Criou a conta. Dispare depois que o servidor confirmou. */
  sign_up: undefined
  /** Fez a ação principal do produto, a de `doc/produto/produto.md`. Dispare a cada vez. */
  core_action: undefined
  /** Viu o preço ou a oferta. */
  view_offer: {
    /** De onde veio, como `inicio` ou `limite-atingido`. */
    place: string
  }
  /** Pagou. Dispare na página de retorno, só com o pagamento confirmado pelo servidor. */
  purchase: {
    /** Número da cobrança. O GA4 usa para não contar a mesma compra duas vezes. */
    transaction_id: string
    /** Valor pago em reais, e não em centavos, como `29.9`. */
    value: number
    /** Moeda, em três letras. */
    currency: 'BRL'
    /** O que foi comprado. */
    items: readonly PurchaseItem[]
  }
}

/** Nome de um evento do app. */
export type AnalyticsEventName = keyof AnalyticsEvents
