import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// `server-only` lança fora de um Server Component. Nos testes, o módulo vira vazio.
vi.mock('server-only', () => ({}))

afterEach(cleanup)
