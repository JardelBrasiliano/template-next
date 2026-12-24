/**
 * Identidade do site para buscadores e redes sociais: título, descrição, Open Graph e JSON-LD.
 *
 * @remarks
 * Troque cada `[MARCADOR]` antes de publicar (doc/tecnico/lancamento.md). A descrição aparece no
 * resultado de busca: uma frase de até 160 caracteres que diz o que o site faz.
 */
export const SITE = {
  /** Nome do produto, no título da aba e no card de compartilhamento. */
  name: '[NOME_DO_PROJETO]',
  /** Frase que aparece embaixo do título no Google. */
  description: '[DESCRICAO_DO_SITE]',
  /** Idioma do Open Graph. */
  locale: 'pt_BR',
  /** Perfis oficiais (Instagram, LinkedIn...) para o JSON-LD. Vazio quando não há. */
  socialProfiles: [] as readonly string[],
} as const

/** Rotas públicas que entram no sitemap. Acrescente cada página pública nova do grupo `(publico)`. */
export const PUBLIC_ROUTES: readonly string[] = ['/', '/privacidade', '/termos']

/**
 * Começo das rotas do grupo `(app)`, a área logada. Ficam fora do robots e exigem sessão.
 *
 * @remarks
 * Vazio no template. Acrescente ao criar a área logada, como `'/painel'`.
 */
export const APP_ROUTE_PREFIXES: readonly string[] = []
