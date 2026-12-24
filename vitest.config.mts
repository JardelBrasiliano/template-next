import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/*.test.ts', 'modules/*/files/**/*.test.{ts,tsx}'],
    env: {
      // Fuso fixo: uma função de data que esquece o `timeZone` passaria por acidente no fuso de quem
      // desenvolve e falharia na máquina de outra pessoa.
      TZ: 'UTC',
    },
  },
})
