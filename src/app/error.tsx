'use client'

import type { ReactNode } from 'react'

import { ErrorScreen } from '@/components/ErrorScreen'

type Props = {
  error: unknown
  retry: () => void
}

export default function ErrorPage({ retry }: Props): ReactNode {
  return <ErrorScreen onRetry={retry} />
}
