// Referência visual do produto: guarda o design e fotografa o app, para comparar um com o outro.
//   node scripts/design.mjs importar <arquivo ...>     imagem ou HTML exportado do canvas
//   node scripts/design.mjs foto <rota ...> [--largura=1280,390] [--base=http://localhost:3000]
//                                           [--entrar=/entrar]
// Com --entrar, a conta de teste local vem de FOTO_EMAIL e FOTO_SENHA.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const DESIGN = 'doc/produto/design'
const FOTOS = '.claude/estado/fotos'
const IMAGENS = new Set(['.png', '.jpg', '.jpeg', '.webp'])
// Altura que a IA lê com nitidez. Sobra menor que RESTO entra na fatia anterior.
const FATIA = 1300
const RESTO = 250
const BYTES_EM_BRANCO = 5000

const [comando, ...resto] = process.argv.slice(2)
const alvos = resto.filter((item) => !item.startsWith('--'))
const opcao = (nome, padrao) =>
  resto.find((item) => item.startsWith(`--${nome}=`))?.slice(nome.length + 3) ?? padrao
const sair = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}
const slug = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Abre o Chrome da máquina ou, sem ele, o Chromium do Playwright. */
async function abrirNavegador() {
  const { chromium } = await import('@playwright/test')
  return chromium
    .launch({ channel: 'chrome' })
    .catch(() => chromium.launch())
    .catch(() =>
      sair('Nenhum navegador. Instale o Chrome ou rode: pnpm exec playwright install chromium'),
    )
}

/** Fotografa uma área da página em fatias e devolve os arquivos. */
async function fatiar(page, area, caminho, fullPage = true) {
  const partes = Math.max(1, Math.ceil((area.height - RESTO) / FATIA))
  const arquivos = []
  for (let i = 0; i < partes; i++) {
    const arquivo = partes === 1 ? `${caminho}.png` : `${caminho}-${i + 1}.png`
    const altura = i === partes - 1 ? area.height - i * FATIA : FATIA
    await page.screenshot({
      path: arquivo,
      fullPage,
      clip: { x: area.x, y: area.y + i * FATIA, width: area.width, height: altura },
    })
    const vazia = statSync(arquivo).size < BYTES_EM_BRANCO
    arquivos.push(vazia ? `${arquivo} (parece em branco: confira)` : arquivo)
  }
  return arquivos
}

const paginaInteira = (page) =>
  page.evaluate(() => ({
    x: 0,
    y: 0,
    width: document.documentElement.clientWidth,
    height: document.documentElement.scrollHeight,
  }))

/** Rola até o fim, para carregar o que só aparece na tela. */
async function rolar(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      scrollTo(0, y)
      await new Promise((pronto) => setTimeout(pronto, 250))
    }
    scrollTo(0, 0)
  })
  await page.waitForTimeout(800)
}

/** HTML exportado: um PNG por quadro do canvas ou, sem quadros, a página inteira. */
async function fotografarHtml(navegador, arquivo) {
  const pasta = join(DESIGN, 'telas', slug(basename(arquivo, extname(arquivo))))
  mkdirSync(pasta, { recursive: true })
  const page = await navegador.newPage({ viewport: { width: 1400, height: 900 } })
  await page.goto(pathToFileURL(arquivo).href, { waitUntil: 'load' })
  await page.waitForTimeout(2500)
  await rolar(page)

  const quadros = await page.locator('.board').all()
  if (quadros.length === 0) return fatiar(page, await paginaInteira(page), join(pasta, 'pagina'))
  const arquivos = []
  for (const [i, quadro] of quadros.entries()) {
    const titulo = await quadro
      .locator('h1, h2, h3')
      .first()
      .innerText({ timeout: 1000 })
      .catch(() => 'tela')
    const quadroInterno = quadro.locator('iframe').first()
    const alvo = (await quadroInterno.count()) > 0 ? quadroInterno : quadro
    // O navegador só pinta o que está na janela: ela cresce até caber o quadro inteiro.
    const alto = await alvo.evaluate((elemento) => elemento.getBoundingClientRect().height)
    await page.setViewportSize({ width: 1400, height: Math.ceil(alto) + 40 })
    const area = await alvo.evaluate((elemento) => {
      elemento.scrollIntoView({ block: 'start', behavior: 'instant' })
      const r = elemento.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: Math.min(r.height, innerHeight - r.y) }
    })
    await page.waitForTimeout(1200)
    const nome = `${String(i + 1).padStart(2, '0')}-${slug(titulo)}`
    arquivos.push(...(await fatiar(page, area, join(pasta, nome), false)))
  }
  return arquivos
}

async function importar() {
  const origens = alvos.map((alvo) => resolve(alvo))
  for (const origem of origens)
    if (!existsSync(origem) || !statSync(origem).isFile()) sair(`Arquivo não encontrado: ${origem}`)
  mkdirSync(join(DESIGN, 'telas'), { recursive: true })

  const prontos = []
  let navegador
  for (const origem of origens) {
    const tipo = extname(origem).toLowerCase()
    if (IMAGENS.has(tipo)) {
      const destino = join(DESIGN, 'telas', `${slug(basename(origem, extname(origem)))}${tipo}`)
      copyFileSync(origem, destino)
      prontos.push(destino)
    } else if (tipo === '.html') {
      navegador ??= await abrirNavegador()
      prontos.push(...(await fotografarHtml(navegador, origem)))
    } else {
      sair(`${basename(origem)}: só imagem ou HTML. Exporte as telas em PNG.`)
    }
  }
  await navegador?.close()
  return prontos
}

async function foto() {
  const base = opcao('base', 'http://localhost:3000')
  await fetch(base).catch(() => sair(`Nada responde em ${base}. Rode pnpm dev antes.`))
  const navegador = await abrirNavegador()
  const contexto = await navegador.newContext()
  const page = await contexto.newPage()

  const entrar = opcao('entrar', '')
  if (entrar) {
    const { FOTO_EMAIL: email, FOTO_SENHA: senha } = process.env
    if (!email || !senha) sair('Com --entrar, passe FOTO_EMAIL e FOTO_SENHA de uma conta de teste.')
    await page.goto(new URL(entrar, base).href, { waitUntil: 'networkidle' })
    await page.locator('input[type=email]').fill(email)
    await page.locator('input[type=password]').fill(senha)
    await page.locator('input[type=password]').press('Enter')
    await page
      .waitForURL((url) => url.pathname !== entrar, { timeout: 15_000 })
      .catch(() => sair(`O login em ${entrar} não saiu da página. Confira a conta de teste.`))
  }

  mkdirSync(FOTOS, { recursive: true })
  const prontos = []
  for (const rota of alvos) {
    for (const largura of opcao('largura', '1280,390').split(',').map(Number)) {
      await page.setViewportSize({ width: largura, height: 900 })
      const resposta = await page.goto(new URL(rota, base).href, { waitUntil: 'load' })
      if ((resposta?.status() ?? 0) >= 400) sair(`${rota} respondeu ${resposta?.status()}.`)
      await page.waitForTimeout(1200)
      await rolar(page)
      const nome = `${slug(rota) || 'inicio'}-${largura}`
      prontos.push(...(await fatiar(page, await paginaInteira(page), join(FOTOS, nome))))
    }
  }
  await navegador.close()
  return prontos
}

const comandos = { importar, foto }
if (!(comando in comandos) || alvos.length === 0)
  sair(readFileSync(import.meta.filename, 'utf8').split('\nimport ')[0])
for (const arquivo of await comandos[comando]()) console.log(arquivo)
