import { MutationObserver, onlineManager } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { getQueryClient } from './query-client'

describe('getQueryClient, sem internet', () => {
  afterEach(() => {
    onlineManager.setOnline(true)
    getQueryClient().clear()
  })

  it('a gravação falha na hora, em vez de ficar pausada e sair sozinha depois', async () => {
    onlineManager.setOnline(false)
    const save = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    const observer = new MutationObserver(getQueryClient(), { mutationFn: save })

    observer.mutate(undefined).catch(() => undefined)

    await vi.waitFor(() => expect(observer.getCurrentResult().status).toBe('error'))
    expect(observer.getCurrentResult().isPaused).toBe(false)

    onlineManager.setOnline(true)
    await getQueryClient().resumePausedMutations()
    expect(save).toHaveBeenCalledTimes(1)
  })
})
