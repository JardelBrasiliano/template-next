import type { Bloqueio, Comparacao } from './nucleo.mjs'

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- travas.json é configuração livre
export type Conferir = (comparacao: Comparacao, travas: any) => Bloqueio[]
