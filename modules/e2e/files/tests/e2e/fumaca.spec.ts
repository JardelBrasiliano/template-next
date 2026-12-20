import { expect, test } from '@playwright/test'
// modulo:supabase
import { createClient } from '@supabase/supabase-js'
// /modulo:supabase

test('a página inicial abre com conteúdo e sem erro no console', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(errors).toEqual([])
})
// modulo:supabase

// O template não traz tela de login, então o teste fala com o Auth. Troque pelo fluxo na tela
// quando ela existir. Só roda contra o banco local.
test('uma conta nova entra e lê só o próprio perfil', async () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
  test.skip(!/127\.0\.0\.1|localhost/.test(url), 'sem banco local no ambiente')

  const db = createClient(url, key, { auth: { persistSession: false } })
  const email = `fumaca.${Date.now()}@example.com`
  const password = 'senha-de-teste-123'

  expect((await db.auth.signUp({ email, password })).error).toBeNull()
  const { data, error } = await db.auth.signInWithPassword({ email, password })
  expect(error).toBeNull()

  const profiles = await db.from('profiles').select('id')
  expect(profiles.data).toEqual([{ id: data.user?.id }])
})
// /modulo:supabase
