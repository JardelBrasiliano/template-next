/**
 * `staleTime` por natureza do dado, em milissegundos.
 *
 * @remarks
 * Use sempre estas constantes, nunca número solto. Com `0`, o dado hidratado pelo servidor nasce
 * vencido e é buscado de novo no primeiro render.
 */
export const STALE_TIME = {
  /** Cadastro e configuração, que mudam pouco: 5 minutos. */
  cadastro: 5 * 60 * 1000,
  /** Lista do dia a dia: 30 segundos. */
  operacional: 30 * 1000,
  /** Total ou valor calculado que precisa estar sempre certo: busca a cada uso. */
  calculo: 0,
} as const
