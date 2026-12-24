'use client'

import { useSyncExternalStore } from 'react'

/** Resposta da pessoa sobre os cookies de medição. */
export type ConsentChoice = 'denied' | 'granted'

const STORAGE_KEY = 'cookie-consent'

// Navegador com armazenamento bloqueado: a resposta vale até fechar a página.
let fallback: ConsentChoice | null = null
let isReviewing = false
let opener: HTMLElement | null = null
const listeners = new Set<() => void>()

function notify(): void {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  // Respondeu em outra aba: esta acompanha.
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/**
 * Lê a resposta guardada neste navegador.
 *
 * @returns `granted`, `denied`, ou `null` quando a pessoa ainda não respondeu.
 */
export function readConsent(): ConsentChoice | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved === 'granted' || saved === 'denied' ? saved : fallback
  } catch {
    return fallback
  }
}

/**
 * Guarda a resposta, fecha o banner e devolve o foco a quem o reabriu.
 *
 * @param choice - A resposta da pessoa.
 */
export function saveConsent(choice: ConsentChoice): void {
  fallback = choice
  try {
    window.localStorage.setItem(STORAGE_KEY, choice)
  } catch {
    // Sem armazenamento, vale o `fallback`.
  }
  isReviewing = false
  notify()
  opener?.focus()
  opener = null
}

/**
 * Reabre o banner para a pessoa mudar a resposta.
 *
 * @param element - Botão que abriu, para onde o foco volta.
 */
export function reviewConsent(element: HTMLElement): void {
  opener = element
  isReviewing = true
  notify()
}

/** O que o banner e a medição precisam saber. */
export interface ConsentState {
  /** Resposta atual. `undefined` no servidor, que não sabe: nada aparece até o navegador ler. */
  choice: ConsentChoice | null | undefined
  /** `true` quando a pessoa reabriu o banner pelo rodapé. */
  isReviewing: boolean
}

/**
 * Acompanha a resposta de cookies e atualiza a tela quando ela muda, inclusive em outra aba.
 *
 * @returns A resposta e se o banner foi reaberto.
 */
export function useConsent(): ConsentState {
  return {
    choice: useSyncExternalStore(subscribe, readConsent, () => undefined),
    isReviewing: useSyncExternalStore(
      subscribe,
      () => isReviewing,
      () => false,
    ),
  }
}
